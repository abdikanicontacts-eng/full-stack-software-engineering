
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import AppShell from './core/layout/AppShell'
import HomePage from './core/pages/HomePage'
import CommunitiesPage from './core/pages/CommunitiesPage'
import CommunityPage from './core/pages/CommunityPage'
import LoginPage from './core/pages/LoginPage'
import RegisterPage from './core/pages/RegisterPage'
import NotFoundPage from './core/pages/NotFoundPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/communities" element={<CommunitiesPage />} />
          <Route path="/communities/:id" element={<CommunityPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
