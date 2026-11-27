// frontend/src/components/layout/Sidebar.jsx

import { Link, useLocation } from 'react-router-dom'
import './sidebar.css'

export default function Sidebar() {
  const location = useLocation()

  const links = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/cash', label: 'Caisse', icon: '💳' },
    { path: '/invoices', label: 'Factures', icon: '🧾' },
    { path: '/checks', label: 'Chèques', icon: '📄' },
    { path: '/inventory', label: 'Stocks', icon: '📦' },
    { path: '/history', label: 'Historique', icon: '📜' },
    { path: '/reports', label: 'Rapports', icon: '📈' },
  ]

  return (
    <aside className="sidebar">
      <nav className="nav">
        {links.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
          >
            <span className="nav-icon">{link.icon}</span>
            <span className="nav-label">{link.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  )
}