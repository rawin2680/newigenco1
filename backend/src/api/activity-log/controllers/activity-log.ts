import { factories } from '@strapi/strapi'
import { getClientIp, writeActivityLog } from '../../../utils/activityLog'

export default factories.createCoreController('api::activity-log.activity-log', ({ strapi }) => ({
  // Records an admin logout. The website admin only clears its own cookie, so it calls this
  // with the admin access token; the token is checked here and is never stored.
  async logout(ctx) {
    const header = String(ctx.request.header.authorization || '')
    const token = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : ''
    const manager = (strapi as any).sessionManager
    if (!token || !manager) return ctx.unauthorized()

    const result = manager('admin').validateAccessToken(token)
    if (!result?.isValid) return ctx.unauthorized()

    const user = await strapi.db.query('admin::user').findOne({ where: { id: Number(result.payload.userId) || result.payload.userId } })
    if (!user) return ctx.unauthorized()

    await writeActivityLog(strapi, {
      action: 'logout',
      entityType: 'admin::user',
      entityId: String(user.id),
      entityTitle: user.email,
      userId: String(user.id),
      userEmail: user.email,
      ipAddress: getClientIp(ctx),
      status: 'success'
    })
    ctx.body = { ok: true }
  }
}))
