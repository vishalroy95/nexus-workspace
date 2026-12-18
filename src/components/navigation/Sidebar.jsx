import { BriefcaseBusiness } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { APP_ROUTES } from '../../app/routes.jsx'
import { canAccessModule } from '../../app/permissions.js'

export default function Sidebar({ role }) {
  const visibleRoutes = APP_ROUTES.filter(({ moduleId }) => canAccessModule(role, moduleId))

  return (
    <aside className="sidebar" aria-label="Main navigation">
      <NavLink className="brand" to="/" aria-label="Nexus Workspace home">
        <span className="brand__mark"><BriefcaseBusiness size={19} strokeWidth={2.1} /></span>
        <span className="brand__name">Nexus<span>Workspace</span></span>
      </NavLink>
      <div className="sidebar__section-label">WORKSPACE</div>
      <nav className="nav-list">
        {visibleRoutes.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) => `nav-link${isActive ? ' nav-link--active' : ''}`}
          >
            <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar__footer">A clearer way to work together.</div>
    </aside>
  )
}
