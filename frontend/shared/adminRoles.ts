export function formatAdminRole(role?: string | null): string {
  if (role === 'adminsystem' || role === 'SystemAdmin') return 'SystemAdmin'
  if (role === 'pending') return 'pending'
  return 'Admin'
}
