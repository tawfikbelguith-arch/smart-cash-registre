// frontend/src/pages/Reports.jsx

import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import './Reports.css'

export default function Reports() {
  const [dailyReports] = useState([
    {
      date: '27-11-2026',
      soldeInitial: 0,
      totalEntrees: 600,
      totalSorties: 50,
      soldePrec: 550,
      heureOuverture: '08:00',
      heureFermeture: '18:00',
    },
    {
      date: '26-11-2026',
      soldeInitial: 1000,
      totalEntrees: 800,
      totalSorties: 300,
      soldePrec: 1500,
      heureOuverture: '08:00',
      heureFermeture: '18:30',
    },
    {
      date: '25-11-2026',
      soldeInitial: 1200,
      totalEntrees: 700,
      totalSorties: 400,
      soldePrec: 1500,
      heureOuverture: '08:00',
      heureFermeture: '18:00',
    },
  ])

  const monthlyReport = {
    totalRevenue: 2100,
    totalExpenses: 750,
    totalInvoices: 3,
    totalChecks: 2,
  }

  const chartData = dailyReports.map((report) => ({
    date: report.date,
    Recettes: report.totalEntrees,
    Dépenses: report.totalSorties,
  }))

  return (
    <div className="reports-page">
      <h1>Rapports & Statistiques</h1>

      {/* Monthly summary */}
      <div className="summary-section">
        <h2>Bilan du Mois</h2>
        <div className="summary-cards">
          <div className="summary-card green">
            <span className="label">Total Recettes</span>
            <span className="value">{monthlyReport.totalRevenue} DT</span>
          </div>
          <div className="summary-card red">
            <span className="label">Total Dépenses</span>
            <span className="value">{monthlyReport.totalExpenses} DT</span>
          </div>
          <div className="summary-card blue">
            <span className="label">Factures</span>
            <span className="value">{monthlyReport.totalInvoices}</span>
          </div>
          <div className="summary-card orange">
            <span className="label">Chèques</span>
            <span className="value">{monthlyReport.totalChecks}</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="chart-section">
        <h2>Évolution Recettes/Dépenses</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="Recettes" fill="#10b981" />
            <Bar dataKey="Dépenses" fill="#ef4444" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Daily reports */}
      <div className="daily-reports-section">
        <h2>Bilans Journaliers</h2>
        <div className="reports-grid">
          {dailyReports.map((report) => (
            <div key={report.date} className="report-card">
              <h3>{report.date}</h3>
              <div className="report-row">
                <span>Solde initial</span>
                <span className="value">{report.soldeInitial} DT</span>
              </div>
              <div className="report-row">
                <span>Total recettes</span>
                <span className="value green">{report.totalEntrees} DT</span>
              </div>
              <div className="report-row">
                <span>Total dépenses</span>
                <span className="value red">{report.totalSorties} DT</span>
              </div>
              <div className="report-row total">
                <span>Solde final</span>
                <span className="value">{report.soldePrec} DT</span>
              </div>
              <div className="report-times">
                <small>⏰ {report.heureOuverture} - {report.heureFermeture}</small>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}