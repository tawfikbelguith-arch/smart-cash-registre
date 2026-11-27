// frontend/src/components/dashboard/AlertsWidget.jsx

import './AlertsWidget.css'

export default function AlertsWidget({ checks = 0, stocks = 0 }) {
  const hasAlerts = checks > 0 || stocks > 0

  return (
    <div className="alerts-widget">
      <h2>🚨 Alertes</h2>

      {!hasAlerts && (
        <div className="no-alerts">
          <p>✓ Aucune alerte</p>
        </div>
      )}

      {checks > 0 && (
        <div className="alert alert-warning">
          <span className="icon">📄</span>
          <div className="content">
            <strong>{checks} Chèque(s) en attente</strong>
            <p>Vérifiez les dates d'échéance</p>
          </div>
        </div>
      )}

      {stocks > 0 && (
        <div className="alert alert-danger">
          <span className="icon">📦</span>
          <div className="content">
            <strong>{stocks} Produit(s) en stock bas</strong>
            <p>Commander rapidement</p>
          </div>
        </div>
      )}
    </div>
  )
}