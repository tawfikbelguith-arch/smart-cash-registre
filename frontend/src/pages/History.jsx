// frontend/src/pages/History.jsx

import { useState } from 'react'
import './History.css'

export default function History() {
  const [transactions] = useState([
    {
      id: 'OP-27-11-2026-001',
      date: '27-11-2026',
      heure: '08:00',
      type: 'OUVERTURE',
      montant: 0,
      solde: 0,
      description: 'Ouverture journée',
    },
    {
      id: 'OP-27-11-2026-002',
      date: '27-11-2026',
      heure: '10:30',
      type: 'AJOUT',
      montant: 100,
      solde: 100,
      description: 'Ajout caisse',
    },
    {
      id: 'OP-27-11-2026-003',
      date: '27-11-2026',
      heure: '12:15',
      type: 'RECETTE',
      montant: 500,
      solde: 600,
      description: 'Vente repas',
    },
    {
      id: 'OP-27-11-2026-004',
      date: '27-11-2026',
      heure: '14:45',
      type: 'RETRAIT',
      montant: 50,
      solde: 550,
      description: 'Retrait espèces',
    },
    {
      id: 'OP-26-11-2026-001',
      date: '26-11-2026',
      heure: '08:00',
      type: 'OUVERTURE',
      montant: 0,
      solde: 0,
      description: 'Ouverture journée',
    },
  ])

  const [filterDay, setFilterDay] = useState('')

  const filteredTransactions = filterDay
    ? transactions.filter((tx) => tx.date === filterDay)
    : transactions

  const uniqueDays = [...new Set(transactions.map((tx) => tx.date))]

  return (
    <div className="history-page">
      <h1>Historique Complet</h1>

      {/* Filter */}
      <div className="filter-section">
        <select value={filterDay} onChange={(e) => setFilterDay(e.target.value)}>
          <option value="">Tous les jours</option>
          {uniqueDays.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>
      </div>

      {/* Transactions table */}
      <div className="transactions-container">
        <table className="transactions-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Jour</th>
              <th>Heure</th>
              <th>Type</th>
              <th>Montant</th>
              <th>Solde</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map((tx) => (
              <tr key={tx.id}>
                <td className="id">{tx.id}</td>
                <td>{tx.date}</td>
                <td>{tx.heure}</td>
                <td>
                  <span className={`type-badge type-${tx.type.toLowerCase()}`}>
                    {tx.type}
                  </span>
                </td>
                <td className="amount">{tx.montant} DT</td>
                <td className="balance">{tx.solde} DT</td>
                <td>{tx.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Stats */}
      <div className="stats-section">
        <div className="stat-card">
          <span className="stat-label">Total transactions</span>
          <span className="stat-value">{transactions.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Jours enregistrés</span>
          <span className="stat-value">{uniqueDays.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Solde final</span>
          <span className="stat-value">
            {transactions[transactions.length - 1]?.solde || 0} DT
          </span>
        </div>
      </div>
    </div>
  )
}