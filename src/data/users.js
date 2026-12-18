import { ROLES } from '../app/permissions.js'

export const USERS = [
  { id: 'user-admin', name: 'Morgan Lee', role: ROLES.ADMINISTRATOR },
  { id: 'user-editor', name: 'Jamie Chen', role: ROLES.EDITOR },
]

export const DEFAULT_USER = USERS[0]
