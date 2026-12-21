
import { NavLink, Outlet } from 'react-router-dom'
import { getEnabledModules, type PlatformModule } from '../modules'

const platformModules: PlatformModule[] = [
  {
    id: 'communities',
    name: 'Communities',
    path: '/communities',
    enabled: true,
  },
  {
    id: 'posts',
    name: 'Posts',
    path: '/posts',
    enabled: false,
  },
]

function AppShell() {
  const enabledModules = getEnabledModules(platformModules)

  return (
    <div className="app-layout">
      <header>
        <h1>Community Platform</h1>
        <nav>
          <NavLink to="/" end>Home</NavLink>

          {enabledModules.map((module) => (
            <NavLink key={module.id} to={module.path}>
              {module.name}
            </NavLink>
          ))}

          <NavLink to="/login">Login</NavLink>
          <NavLink to="/register">Register</NavLink>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>

      <footer>
        <p>Community Platform © 2026</p>
      </footer>
    </div>
  )
}

export default AppShell
