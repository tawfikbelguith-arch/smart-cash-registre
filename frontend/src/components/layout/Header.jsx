// frontend/src/components/layout/Header.jsx

import './header.css'

export default function Header() {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <span className="logo-icon">🏪</span>
          <span className="logo-text">Smart Cash Register</span>
        </div>
        <div className="header-info">
          <span className="user">Admin</span>
          <span className="date">{new Date().toLocaleDateString('fr-FR')}</span>
        </div>
      </div>
    </header>
  )
}