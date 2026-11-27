// frontend/src/pages/Checks.jsx

import { useState } from 'react'
import './Checks.css'

export default function Checks() {
  const [checks, setChecks] = useState([
    {
      id: 'CHK-001',
      montant: 500,
      fournisseur: 'Fournisseur A',
      date_emission: '2026-11-20',
      date_presentation: '2026-11-29',
      statut: 'EN_ATTENTE',
    },
    {
      id: 'CHK-002',
      montant: 1200,
      fournisseur: 'Fournisseur B',
      date_emission: '2026-11-25',
      date_presentation: '2026-12-05',
      statut: 'PRESENT',
    },
  ])

  const [newCheck, setNewCheck] = useState({
    montant: '',
    fournisseur: '',
    date_presentation: '',
  })

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setNewCheck((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleAddCheck = (e) => {
    e.preventDefault()
    if (!newCheck.montant || !newCheck.fournisseur) {
      alert('Remplissez tous les champs')
      return
    }

    const check = {
      id: `CHK-${checks.length + 1}`,
      ...newCheck,
      date_emission: new Date().toISOString().split('T')[0],
      statut: 'EN_ATTENTE',
    }

    setChecks([...checks, check])
    setNewCheck({ montant: '', fournisseur: '', date_presentation: '' })
    alert('Chèque enregistré')
  }

  return (
    <div className="checks-page">
      <h1>Gestion des Chèques</h1>

      {/* Form */}
      <div className="form-section">
        <h2>Ajouter un Chèque</h2>
        <form onSubmit={handleAddCheck} className="check-form">
          <input
            type="number"
            name="montant"
            placeholder="Montant (DT)"
            value={newCheck.montant}
            onChange={handleInputChange}
            step="0.01"
            min="0"
          />
          <input
            type="text"
            name="fournisseur"
            placeholder="Fournisseur"
            value={newCheck.fournisseur}
            onChange={handleInputChange}
          />
          <input
            type="date"
            name="date_presentation"
            value={newCheck.date_presentation}
            onChange={handleInputChange}
          />
          <button type="submit">✓ Enregistrer</button>
        </form>
      </div>

      {/* List */}
      <div className="checks-list">
        <h2>Chèques ({checks.length})</h2>
        {checks.map((check) => (
          <div key={check.id} className="check-item">
            <div className="check-info">
              <strong>{check.id}</strong> - {check.montant} DT
              <p>{check.fournisseur}</p>
              <p>À présenter: {check.date_presentation}</p>
            </div>
            <span className={`badge ${check.statut.toLowerCase()}`}>
              {check.statut}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}