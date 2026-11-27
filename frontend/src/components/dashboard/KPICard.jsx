// frontend/src/components/dashboard/KPICard.jsx

import './KPICard.css'

export default function KPICard({ title, value, color = 'primary', icon }) {
  return (
    <div className={`kpi-card kpi-${color}`}>
      {icon && <span className="kpi-icon">{icon}</span>}
      <h3>{title}</h3>
      <p className="kpi-value">{value}</p>
    </div>
  )
}