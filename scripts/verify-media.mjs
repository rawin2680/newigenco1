// Checks that every picture row in the database has its file on disk, and lists files nobody uses.
// Read only. Run after a restore, or any time:
//   set -a; . frontend/.env; set +a; node scripts/verify-media.mjs        (from the repo root)
// Exit code 0 = all good, 1 = some pictures are missing.
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { readdir, readFile, stat } from 'node:fs/promises'
import { resolve, sep } from 'node:path'

const require = createRequire(resolve(process.cwd(), 'frontend/package.json'))
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
const uploadDir = resolve(process.env.UPLOAD_DIR?.trim() || './uploads')
const deep = process.argv.includes('--hash')

async function walk(dir, base = dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const full = resolve(dir, entry.name)
    if (entry.isDirectory()) await walk(full, base, out)
    else if (!entry.name.startsWith('.tmp-')) out.push(full.slice(base.length + 1).split(sep).join('/'))
  }
  return out
}

const rows = await prisma.cmsMediaFile.findMany({ select: { id: true, name: true, filePath: true, sizeBytes: true, data: !!deep } })
const onDisk = new Set(await walk(uploadDir))
const missing = [], inDbOnly = [], wrongSize = []
const used = new Set()
for (const row of rows) {
  if (!row.filePath) { inDbOnly.push(row); continue }   // avatars and old rows kept in the database
  used.add(row.filePath)
  if (!onDisk.has(row.filePath)) { missing.push(row); continue }
  const size = (await stat(resolve(uploadDir, row.filePath))).size
  if (row.sizeBytes && size !== row.sizeBytes) wrongSize.push({ ...row, size })
}
const orphans = [...onDisk].filter(file => !used.has(file))

console.log(`uploadDir        : ${uploadDir}`)
console.log(`picture rows     : ${rows.length}`)
console.log(`files in folder  : ${onDisk.size}`)
console.log(`OK on disk       : ${rows.length - missing.length - inDbOnly.length}`)
console.log(`kept in database : ${inDbOnly.length} (no file path, served from the database)`)
console.log(`MISSING files    : ${missing.length}`)
for (const row of missing) console.log(`   id=${row.id}  ${row.filePath}   (original name: ${row.name})`)
console.log(`wrong size       : ${wrongSize.length}`)
for (const row of wrongSize) console.log(`   id=${row.id}  ${row.filePath}  database=${row.sizeBytes}B  disk=${row.size}B`)
console.log(`files nobody uses: ${orphans.length}`)
for (const file of orphans.slice(0, 20)) console.log(`   ${file}`)
if (orphans.length > 20) console.log(`   ... and ${orphans.length - 20} more`)
await prisma.$disconnect()
if (missing.length) { console.log('\nRESULT: PROBLEM - copy the missing files or restore the uploads folder.'); process.exit(1) }
console.log('\nRESULT: OK - every picture in the database has its file.')
