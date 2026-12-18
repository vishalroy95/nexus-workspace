export const ROLES = {
  ADMINISTRATOR: 'administrator',
  EDITOR: 'editor',
}

// This map is the single source of truth for module access. Both route guards
// and navigation visibility use canAccessModule below.
export const ROLE_PERMISSIONS = {
  [ROLES.ADMINISTRATOR]: ['projects', 'clients', 'finance', 'hiring', 'sales'],
  [ROLES.EDITOR]: ['projects', 'clients'],
}

export function canAccessModule(role, moduleId) {
  if (!moduleId) return true
  return ROLE_PERMISSIONS[role]?.includes(moduleId) ?? false
}
