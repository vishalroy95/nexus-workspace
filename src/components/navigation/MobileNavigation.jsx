import { NavLink } from 'react-router-dom'
import { APP_ROUTES } from '../../app/routes.jsx'
import { canAccessModule } from '../../app/permissions.js'

export default function MobileNavigation({ role, onNavigate }) {
  const visibleRoutes = APP_ROUTES.filter(({ moduleId }) => canAccessModule(role, moduleId))

  return (
    <nav className="mobile-navigation" aria-label="Mobile navigation">
      {visibleRoutes.map(({ path, label, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === '/'}
          onClick={onNavigate}
          className={({ isActive }) => `nav-link${isActive ? ' nav-link--active' : ''}`}
        >
          <Icon size={18} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
