import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/navigation/Sidebar.jsx'
import MobileNavigation from '../components/navigation/MobileNavigation.jsx'
import Topbar from '../components/navigation/Topbar.jsx'

export default function AppShell({ user, onRoleChange, children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="workspace-shell">
      <Sidebar role={user.role} />
      <div className="workspace-shell__main">
        <Topbar
          user={user}
          onRoleChange={onRoleChange}
          onMenuClick={() => setMobileMenuOpen((open) => !open)}
          menuOpen={mobileMenuOpen}
        />
        {mobileMenuOpen && (
          <MobileNavigation
            role={user.role}
            onNavigate={() => setMobileMenuOpen(false)}
          />
        )}
        <main className="workspace-content" key={location.pathname}>
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
  )
}
