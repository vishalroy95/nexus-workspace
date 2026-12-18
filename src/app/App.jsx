import { useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import AppShell from './AppShell.jsx'
import AppRoutes from './routes.jsx'
import { DEFAULT_USER } from '../data/users.js'

export default function App() {
  const [user, setUser] = useState(DEFAULT_USER)

  return (
    <BrowserRouter>
      <AppShell user={user} onRoleChange={setUser}>
        <AppRoutes user={user} />
      </AppShell>
    </BrowserRouter>
  )
}
