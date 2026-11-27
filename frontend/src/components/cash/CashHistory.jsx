// frontend/src/components/cash/CashHistory.jsx

import './CashHistory.css'

export default function CashHistory({ operations }) {
  if (!operations || operations.length === 0) {
    return (
      <div className="cash-history">
        <h2>Historique</h2>
        <p className="empty">Aucune opération enregistrée</p>
      </div>
    )
  }

  return (
    <div className="cash-history">
      <h2>Historique des opérations</h2>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Heure</th>
              <th>Type</th>
              <th>Montant</th>
              <th>Solde</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {operations.map((op, idx) => (
              <tr key={idx}>
                <td>{new Date(op.timestamp).toLocaleTimeString('fr-FR')}</td>
                <td>
                  <span className={`badge badge-${op.operation_type.toLowerCase()}`}>
                    {op.operation_type}
                  </span>
                </td>
                <td>{op.amount} DT</td>
                <td className="balance">{op.new_balance} DT</td>
                <td>
                  <span className="status-synced">✓ Synced</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}