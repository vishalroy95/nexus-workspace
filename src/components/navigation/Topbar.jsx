import { Menu, X } from 'lucide-react'
import { ROLES } from '../../app/permissions.js'
import { USERS } from '../../data/users.js'

export default function Topbar({ user, onRoleChange, onMenuClick, menuOpen }) {
  const roleLabel = user.role === ROLES.ADMINISTRATOR ? 'Administrator' : 'Editor'

  return (
    <header className="topbar">
      <button
        className="icon-button topbar__menu"
        type="button"
        onClick={onMenuClick}
        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={menuOpen}
      >
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <div className="topbar__context">
        <span className="topbar__eyebrow">NEXUS WORKSPACE</span>
        <span className="topbar__role">{roleLabel} view</span>
      </div>
      <label className="role-switcher">
        <span>Demo role</span>
        <select
          aria-label="Switch demo role"
          value={user.id}
          onChange={(event) => {
            const selectedUser = USERS.find(({ id }) => id === event.target.value)
            if (selectedUser) onRoleChange(selectedUser)
          }}
        >
          {USERS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.role === ROLES.ADMINISTRATOR ? 'Administrator' : 'Editor'}
            </option>
          ))}
        </select>
      </label>
      <div className="topbar__avatar" aria-label={`Signed in as ${user.name}`} title={user.name}>
        {user.name.split(' ').map((part) => part[0]).join('')}
      </div>
    </header>
  )
}
