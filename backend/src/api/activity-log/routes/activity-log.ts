import { factories } from '@strapi/strapi'

// Read-only core routes: no create/update/delete endpoints exist for logs.
// Neither find nor findOne is granted to the public role, so only API tokens or the admin can read them.
export default factories.createCoreRouter('api::activity-log.activity-log', {
  only: ['find', 'findOne']
})
