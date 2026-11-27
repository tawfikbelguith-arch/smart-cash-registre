// frontend/src/pages/Dashboard.jsx

import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import backendAPI from '@services/backendAPI'
import DeviceStatus from '@components/dashboard/DeviceStatus'
import KPICard from '@components/dashboard/KPICard'
import AlertsWidget from '@components/dashboard/AlertsWidget'
import './Dashboard.css'

export default function Dashboard() {
  const [data, setData] = useState({
    daily_total: 0,
    current_balance: 0,
    total_entries: 0,
    total_exits: 0,
    pending_checks: 0,
    low_stock_alerts: 0,
    chart_data: [],
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Simuler données (en prod, fetch depuis backend)
    const mockData = {
      daily_total: 2500,
      current_balance: 1800,
      total_entries: 3300,
      total_exits: 1500,
      pending_checks: 2,
      low_stock_alerts: 1,
      chart_data: [
        { time: '08:00', balance: 0 },
        { time: '10:00', balance: 500 },
        { time: '12:00', balance: 1200 },
        { time: '14:00', balance: 1800 },
        { time: '16:00', balance: 1500 },
        { time: '18:00', balance: 1800 },
      ],
    }

    setData(mockData)
    setLoading(false)
  }, [])

  if (loading) return <div className="dashboard loading">Chargement...</div>
  if (error) return <div className="dashboard error">Erreur: {error}</div>

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      {/* Monitoring IoT */}
      <DeviceStatus />

      {/* KPI Cards */}
      <div className="kpi-grid">
        <KPICard
          title="Recette du jour"
          value={`${data.daily_total} DT`}
          color="success"
          icon="📊"
        />
        <KPICard
          title="Solde actuel"
          value={`${data.current_balance} DT`}
          color="primary"
          icon="💰"
        />
        <KPICard
          title="Ajouts"
          value={`${data.total_entries} DT`}
          color="info"
          icon="⬆️"
        />
        <KPICard
          title="Retraits"
          value={`${data.total_exits} DT`}
          color="warning"
          icon="⬇️"
        />
      </div>

      {/* Graphique */}
      <div className="chart-container">
        <h2>Évolution du solde</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data.chart_data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="balance" stroke="#3b82f6" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Alertes */}
      <AlertsWidget checks={data.pending_checks} stocks={data.low_stock_alerts} />
    </div>
  )
}