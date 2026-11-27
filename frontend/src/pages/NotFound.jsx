// frontend/src/pages/NotFound.jsx

import { Link } from 'react-router-dom'
import './notfound.css'

export default function NotFound() {
  return (
    <div className="not-found">
      <h1>404</h1>
      <p>Page non trouvée</p>
      <Link to="/" className="link">← Retour au Dashboard</Link>
    </div>
  )
}