// frontend/src/components/layout/Footer.jsx

import './footer.css'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <p>© {year} Smart Cash Register - Système de Caisse Intelligente</p>
      <p>v1.0.0 | <a href="#support">Support</a> | <a href="#docs">Documentation</a></p>
    </footer>
  )
}