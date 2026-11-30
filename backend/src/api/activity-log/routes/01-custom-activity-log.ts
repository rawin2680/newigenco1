export default {
  routes: [
    {
      method: 'POST',
      path: '/activity-logs/logout',
      handler: 'activity-log.logout',
      // The controller checks the admin access token itself.
      config: { auth: false }
    }
  ]
}
