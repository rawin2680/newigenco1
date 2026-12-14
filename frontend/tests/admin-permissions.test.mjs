import assert from 'node:assert/strict'
import { randomBytes, randomUUID, scryptSync } from 'node:crypto'
import { test } from 'node:test'
import pg from 'pg'

const base = 'http://127.0.0.1:3000/api/admin'

test('admin can edit content and read history, but cannot manage adminsystem', async t => {
  const databaseUrl = new URL(process.env.DATABASE_URL)
  assert.equal(databaseUrl.hostname, 'postgres', 'Run inside the local Docker frontend')
  assert.ok(!process.env.VERCEL && !process.env.VERCEL_ENV && !process.env.NEON_DATABASE_URL)

  const db = new pg.Client({ connectionString: databaseUrl.href })
  await db.connect()
  const marker = 'permission-test-' + randomUUID()
  const adminEmail = marker + '-admin@example.invalid'
  const systemEmail = marker + '-system@example.invalid'
  const password = randomUUID()
  const salt = randomBytes(16).toString('hex')
  const hash = salt + ':' + scryptSync(password, salt, 64).toString('hex')
  t.after(async () => {
    try {
      await db.query('DELETE FROM cms_products WHERE slug = $1', [marker])
      await db.query('DELETE FROM cms_news_articles WHERE slug = $1', [marker])
      await db.query('DELETE FROM activity_logs WHERE actor_email = $1', [adminEmail])
      await db.query('DELETE FROM cms_admin_users WHERE email IN ($1, $2)', [adminEmail, systemEmail])
    } finally {
      await db.end()
    }
  })

  await db.query('INSERT INTO cms_admin_users (email, role, password_hash) VALUES ($1, $2, $3)', [adminEmail, 'admin', hash])
  const { rows: [system] } = await db.query(
    'INSERT INTO cms_admin_users (email, role, password_hash) VALUES ($1, $2, $3) RETURNING id',
    [systemEmail, 'adminsystem', hash]
  )
  const login = await fetch(base + '/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: adminEmail, password })
  })
  assert.equal(login.status, 200)
  const cookie = login.headers.get('set-cookie')?.split(';')[0]
  assert.ok(cookie, 'Login should issue a session cookie')

  async function request(method, path, status, body) {
    const response = await fetch(base + path, {
      method,
      headers: { cookie, 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body)
    })
    assert.equal(response.status, status, method + ' ' + path)
    return response.json()
  }

  await request('PUT', '/users/' + system.id, 403, { role: 'admin' })
  await request('PUT', '/users/' + system.id, 403, { password: randomUUID() })
  await request('DELETE', '/users/' + system.id, 403)

  for (const [uid, field] of [['api::product.product', 'name'], ['api::news-article.news-article', 'title']]) {
    const collection = '/collection/' + encodeURIComponent(uid)
    const { data: item } = await request('POST', collection, 200, { [field]: marker, slug: marker, _publish: false })
    const itemPath = collection + '/' + item.documentId
    const { data: edited } = await request('PUT', itemPath, 200, { [field]: marker + ' edited' })
    assert.equal(edited[field], marker + ' edited')
    const publicPath = field === 'name' ? 'products' : 'news'
    const apiPath = field === 'name' ? 'products' : 'news-articles'
    async function assertPublicVisibility(visible) {
      const response = await fetch(new URL('/api/' + apiPath, base))
      assert.equal(response.status, 200)
      const { data } = await response.json()
      assert.equal(data.some(entry => entry.documentId === item.documentId), visible)
      const detail = await fetch(new URL('/' + publicPath + '/' + marker, base))
      assert.equal(detail.status, visible ? 200 : 404)
    }

    await assertPublicVisibility(false)
    await request('POST', itemPath + '/publish', 200, { action: 'publish' })
    await assertPublicVisibility(true)
    await request('POST', itemPath + '/publish', 200, { action: 'unpublish' })
    await assertPublicVisibility(false)
    await request('POST', itemPath + '/publish', 200, { action: 'publish' })
    await request('DELETE', itemPath, 200)
    await assertPublicVisibility(false)
    await request('PUT', itemPath, 404, { [field]: marker })
    const kind = field === 'name' ? 'product' : 'news'
    const trashed = await request('GET', '/trash', 200)
    assert.ok(trashed.items.some(entry => entry.kind === kind && entry.documentId === item.documentId))
    await request('POST', '/trash/restore', 200, { kind, documentId: item.documentId })
    const restored = await request('PUT', itemPath, 200, { [field]: marker + ' restored' })
    assert.equal(restored.data.publishedAt, null)
    await assertPublicVisibility(false)
  }

  const { results } = await request('GET', '/activity-logs?limit=100', 200)
  const actions = results.filter(row => row.actorEmail === adminEmail).map(row => row.action)
  for (const action of ['CREATE', 'UPDATE', 'DELETE', 'RESTORE']) {
    assert.equal(actions.filter(value => value === action).length, action === 'UPDATE' ? 4 : 2, action)
  }
})
