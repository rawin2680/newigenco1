import { createHash, randomBytes } from 'node:crypto'
import { chmod, mkdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { isAbsolute, normalize, resolve, sep } from 'node:path'
import { PrismaClient } from '@prisma/client'

const args = new Set(process.argv.slice(2))
const applyMode = args.has('--apply')
const purgeMode = args.has('--purge-data')
const dryRun = !applyMode && !purgeMode || args.has('--dry-run')

const ADMIN_AVATAR_PREFIX = 'igenco:admin-avatar:'
const uploadDir = resolve(process.env.UPLOAD_DIR?.trim() || './uploads')
const prisma = new PrismaClient()

function sha256(buf) {
  return createHash('sha256').update(buf).digest('hex')
}

function resolveSafePath(relPath) {
  if (!relPath || typeof relPath !== 'string' || relPath.includes('\0')) return null
  const trimmed = relPath.trim().replace(/\\/g, '/')
  if (!trimmed || trimmed.startsWith('/') || isAbsolute(trimmed)) return null
  const cleaned = normalize(trimmed)
  if (!cleaned || cleaned === '.' || cleaned.startsWith('..') || cleaned.includes(`..${sep}`)) return null
  const full = resolve(uploadDir, cleaned)
  if (full !== uploadDir && !full.startsWith(uploadDir + sep)) return null
  return full
}

function inferExt(buf, mime) {
  const head = buf.subarray(0, 12)
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return 'jpg'
  if (head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (head.subarray(0, 4).toString('latin1') === 'GIF8') return 'gif'
  if (head.subarray(0, 4).toString('latin1') === 'RIFF' && head.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp'
  if (head.subarray(0, 5).toString('latin1') === '%PDF-') return 'pdf'
  if (mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') return 'docx'
  if (mime === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') return 'xlsx'
  if (mime === 'application/vnd.openxmlformats-officedocument.presentationml.presentation') return 'pptx'
  return 'bin'
}

async function writeAtomic(buf, ext, createdAt) {
  const d = createdAt ? new Date(createdAt) : new Date()
  const year = String(d.getUTCFullYear())
  const month = String(d.getUTCMonth() + 1).padStart(2, '0')
  const relPath = `${year}/${month}/${randomBytes(16).toString('hex')}.${ext}`
  const fullPath = resolveSafePath(relPath)
  if (!fullPath) throw new Error(`Unsafe target path: ${relPath}`)

  const dir = resolve(uploadDir, year, month)
  await mkdir(dir, { recursive: true, mode: 0o750 })
  const tmpPath = resolve(dir, `.tmp-${randomBytes(8).toString('hex')}`)
  try {
    await writeFile(tmpPath, buf, { mode: 0o640 })
    await chmod(tmpPath, 0o640).catch(() => {})
    await rename(tmpPath, fullPath)
  } catch (err) {
    await unlink(tmpPath).catch(() => {})
    throw err
  }
  return { relPath, fullPath }
}

async function migrateToDisk() {
  const rows = await prisma.cmsMediaFile.findMany({
    where: {
      data: { not: null },
      OR: [{ filePath: null }, { filePath: '' }],
      NOT: { url: { startsWith: ADMIN_AVATAR_PREFIX } }
    },
    select: { id: true, url: true, name: true, mime: true, data: true, createdAt: true },
    orderBy: { id: 'asc' }
  })

  console.log(`[MIGRATE] uploadDir=${uploadDir} | dryRun=${dryRun} | candidates=${rows.length}`)
  let migrated = 0
  let totalBytes = 0

  for (const row of rows) {
    if (!row.data) continue
    const buf = Buffer.from(row.data)
    const expectedHash = sha256(buf)
    const ext = inferExt(buf, row.mime)
    totalBytes += buf.length

    if (dryRun) {
      console.log(`  [DRY-RUN] id=${row.id} (${row.name}) size=${buf.length}B ext=${ext} sha256=${expectedHash.slice(0, 12)}...`)
      continue
    }

    const { relPath, fullPath } = await writeAtomic(buf, ext, row.createdAt)
    const writtenBuf = await readFile(fullPath)
    const actualHash = sha256(writtenBuf)
    if (actualHash !== expectedHash) {
      await unlink(fullPath).catch(() => {})
      throw new Error(`Hash mismatch for id=${row.id}: expected ${expectedHash}, got ${actualHash}`)
    }

    await prisma.cmsMediaFile.update({
      where: { id: row.id },
      data: { filePath: relPath }
    })
    migrated++
    console.log(`  [OK] id=${row.id} -> ${relPath} (${buf.length}B, hash verified, data kept)`)
  }

  console.log(`[MIGRATE_SUMMARY] dryRun=${dryRun} migrated=${migrated}/${rows.length} totalMB=${(totalBytes / (1024 * 1024)).toFixed(2)}`)
}

async function purgeOldBlobData() {
  const rows = await prisma.cmsMediaFile.findMany({
    where: {
      data: { not: null },
      filePath: { not: null },
      NOT: [
        { filePath: '' },
        { url: { startsWith: ADMIN_AVATAR_PREFIX } }
      ]
    },
    select: { id: true, url: true, filePath: true, data: true },
    orderBy: { id: 'asc' }
  })

  console.log(`[PURGE] uploadDir=${uploadDir} | dryRun=${dryRun} | candidates=${rows.length}`)
  let purged = 0
  let skipped = 0

  for (const row of rows) {
    if (!row.data || !row.filePath) continue
    const fullPath = resolveSafePath(row.filePath)
    if (!fullPath) {
      console.error(`  [SKIP] id=${row.id} unsafe filePath=${row.filePath}`)
      skipped++
      continue
    }
    let diskBuf
    try {
      const st = await stat(fullPath)
      if (!st.isFile()) throw new Error('Not a regular file')
      diskBuf = await readFile(fullPath)
    } catch (err) {
      console.error(`  [SKIP] id=${row.id} missing/unreadable file=${fullPath}: ${err.message}`)
      skipped++
      continue
    }

    const dbHash = sha256(Buffer.from(row.data))
    const diskHash = sha256(diskBuf)
    if (dbHash !== diskHash) {
      console.error(`  [SKIP] id=${row.id} hash mismatch (db=${dbHash.slice(0, 12)} disk=${diskHash.slice(0, 12)})`)
      skipped++
      continue
    }

    if (dryRun) {
      console.log(`  [DRY-RUN PURGE] id=${row.id} file=${row.filePath} hash=${diskHash.slice(0, 12)}...`)
      continue
    }

    await prisma.cmsMediaFile.update({
      where: { id: row.id },
      data: { data: null }
    })
    purged++
    console.log(`  [PURGED] id=${row.id} data=NULL (file=${row.filePath} verified)`)
  }

  if (!dryRun && purged > 0) {
    console.log('[PURGE] Running OPTIMIZE TABLE cms_media_files ...')
    await prisma.$executeRawUnsafe('OPTIMIZE TABLE cms_media_files')
    console.log('[PURGE] OPTIMIZE TABLE cms_media_files OK')
  }

  console.log(`[PURGE_SUMMARY] dryRun=${dryRun} purged=${purged} skipped=${skipped} total=${rows.length}`)
}

async function main() {
  if (purgeMode) {
    await purgeOldBlobData()
  } else {
    await migrateToDisk()
  }
}

main()
  .catch((err) => {
    console.error('MEDIA_MIGRATION_ERROR:', err)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
