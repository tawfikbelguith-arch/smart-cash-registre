// frontend/src/pages/CashManagement.jsx

import { useState, useEffect } from 'react'
import backendAPI from '@services/backendAPI'
import CashHistory from '@components/cash/CashHistory'
import TransactionForm from '@components/cash/TransactionForm'
import './CashManagement.css'

export default function CashManagement() {
  const [dayOpened, setDayOpened] = useState(false)
  const [currentBalance, setCurrentBalance] = useState(0)
  const [operations, setOperations] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  const deviceId = 'ESP32-CAISSE-001'

  const handleOpenDay = async () => {
    setLoading(true)
    try {
      const response = await backendAPI.openDay(deviceId)
      setDayOpened(true)
      setCurrentBalance(response.data.initial_balance)
      setMessage(`✓ Journée ouverte - Solde initial: ${response.data.initial_balance} DT`)
      setTimeout(() => setMessage(null), 3000)
    } catch (error) {
      setMessage(`✗ Erreur: ${error.response?.data?.error || error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleAddTransaction = async (transaction) => {
    setLoading(true)
    try {
      const response = await backendAPI.addTransaction(deviceId, transaction)
      setCurrentBalance(response.data.new_balance)
      setOperations([...operations, response.data])
      setMessage(`✓ Transaction enregistrée - Nouveau solde: ${response.data.new_balance} DT`)
      setTimeout(() => setMessage(null), 3000)
    } catch (error) {
      setMessage(`✗ Erreur: ${error.response?.data?.error || error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="cash-management">
      <h1>Gestion de Caisse</h1>

      {message && (
        <div className={`message ${message.startsWith('✓') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <div className="cash-status">
        <div className="status-box">
          <span className="label">État:</span>
          <span className={`value ${dayOpened ? 'open' : 'closed'}`}>
            {dayOpened ? '🟢 Ouverte' : '🔴 Fermée'}
          </span>
        </div>
        <div className="status-box">
          <span className="label">Solde actuel:</span>
          <span className="value">{currentBalance} DT</span>
        </div>
      </div>

      {!dayOpened ? (
        <button
          onClick={handleOpenDay}
          disabled={loading}
          className="btn btn-primary btn-lg"
        >
          {loading ? 'Ouverture...' : '📂 Ouvrir Journée'}
        </button>
      ) : (
        <>
          <TransactionForm onSubmit={handleAddTransaction} disabled={loading} />
          <CashHistory operations={operations} />
        </>
      )}
    </div>
  )
}