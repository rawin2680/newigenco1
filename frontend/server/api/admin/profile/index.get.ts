import { avatarUrl, getAdminProfileContext } from '../../../utils/adminProfile'

export default defineEventHandler(async event => {
  const { prisma, user, avatarKey } = await getAdminProfileContext(event)
  const avatar = await prisma.cmsMediaFile.findFirst({ where: { url: avatarKey }, select: { id: true } })
  return { user, avatarUrl: avatarUrl(avatar?.id) }
})
