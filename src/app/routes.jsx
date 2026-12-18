import {
  LayoutDashboard,
  FolderKanban,
  UsersRound,
  WalletCards,
  UserRoundSearch,
  TrendingUp,
  Palette,
} from 'lucide-react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { canAccessModule } from './permissions.js'
import DashboardPage from '../pages/DashboardPage.jsx'
import ClientOverviewPage from '../pages/ClientOverviewPage.jsx'
import DesignSystemPage from '../pages/DesignSystemPage.jsx'
import ProjectsPage from '../pages/ProjectsPage.jsx'
import ClientsPage from '../pages/ClientsPage.jsx'
import FinancePage from '../pages/FinancePage.jsx'
import HiringPage from '../pages/HiringPage.jsx'
import SalesPage from '../pages/SalesPage.jsx'

export const APP_ROUTES = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard, element: <DashboardPage /> },
  { path: '/projects', label: 'Projects', moduleId: 'projects', icon: FolderKanban, element: <ProjectsPage /> },
  { path: '/clients', label: 'Clients', moduleId: 'clients', icon: UsersRound, element: <ClientsPage /> },
  { path: '/finance', label: 'Finance', moduleId: 'finance', icon: WalletCards, element: <FinancePage /> },
  { path: '/hiring', label: 'Hiring', moduleId: 'hiring', icon: UserRoundSearch, element: <HiringPage /> },
  { path: '/sales', label: 'Sales', moduleId: 'sales', icon: TrendingUp, element: <SalesPage /> },
  { path: '/design-system', label: 'Design system', icon: Palette, element: <DesignSystemPage /> },
]

function ProtectedPage({ user, moduleId, children }) {
  if (!canAccessModule(user.role, moduleId)) {
    return (
      <section className="access-denied" role="alert">
        <span className="access-denied__icon" aria-hidden="true">↗</span>
        <div>
          <h1>Access restricted</h1>
          <p>Your {user.role.replace('-', ' ')} role does not have access to this module.</p>
        </div>
      </section>
    )
  }
  return children
}

export default function AppRoutes({ user }) {
  return (
    <Routes>
      {APP_ROUTES.map(({ path, moduleId, element }) => {
        const page = path === '/' ? <DashboardPage user={user} /> : element
        return (
          <Route
            key={path}
            path={path}
            element={<ProtectedPage user={user} moduleId={moduleId}>{page}</ProtectedPage>}
          />
        )
      })}
      <Route
        path="/clients/:clientId"
        element={<ProtectedPage user={user} moduleId="clients"><ClientOverviewPage user={user} /></ProtectedPage>}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
