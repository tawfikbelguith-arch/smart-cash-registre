// frontend/src/components/dashboard/DeviceStatus.jsx

import { useEffect, useState } from 'react'
import backendAPI from '@services/backendAPI'
import './devicestatus.css'

export default function DeviceStatus() {
  const [deviceStatus, setDeviceStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const deviceId = 'ESP32-CAISSE-001' // À faire configurable

  useEffect(() => {
    // Polling toutes les 10 secondes
    const pollInterval = setInterval(fetchDeviceStatus, 10000)

    // Fetch immédiat
    fetchDeviceStatus()

    return () => clearInterval(pollInterval)
  }, [])

  const fetchDeviceStatus = async () => {
    try {
      const response = await backendAPI.getDeviceStatus(deviceId)
      setDeviceStatus(response.data)
      setError(null)
      setLoading(false)
    } catch (err) {
      console.error('Erreur fetch device status:', err)
      setError(err.message)
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="device-status loading">Chargement...</div>
  }

  if (error) {
    return <div className="device-status error">Erreur: {error}</div>
  }

  if (!deviceStatus) {
    return <div className="device-status unknown">Statut inconnu</div>
  }

  const isConnected = deviceStatus.connection_status === 'CONNECTED'
  const timeSinceHeartbeat = deviceStatus.time_since_heartbeat_seconds

  return (
    <div className={`device-status ${isConnected ? 'connected' : 'disconnected'}`}>
      <div className="device-header">
        <div className={`status-indicator ${isConnected ? 'green' : 'red'}`} />
        <span className="status-text">
          {isConnected ? 'Connecté' : 'Déconnecté'}
        </span>
      </div>

      <div className="device-details">
        <div className="detail-row">
          <span className="label">Appareil :</span>
          <span className="value">{deviceStatus.device_id}</span>
        </div>

        <div className="detail-row">
          <span className="label">Dernière sync :</span>
          <span className="value">
            {timeSinceHeartbeat < 60
              ? `${timeSinceHeartbeat}s`
              : `${Math.floor(timeSinceHeartbeat / 60)}m`}
          </span>
        </div>

        <div className="detail-row">
          <span className="label">En attente :</span>
          <span className={`value ${deviceStatus.queue_pending > 0 ? 'warning' : ''}`}>
            {deviceStatus.queue_pending} opérations
          </span>
        </div>

        <div className="detail-row">
          <span className="label">Batterie :</span>
          <span className="value">{deviceStatus.battery_percentage}%</span>
        </div>

        <div className="detail-row">
          <span className="label">Signal WiFi :</span>
          <span className="value">{deviceStatus.wifi_signal_dbm} dBm</span>
        </div>
      </div>

      {!isConnected && (
        <div className="alert alert-warning">
          ⚠️ Appareil déconnecté depuis plus de 90 secondes
        </div>
      )}

      {deviceStatus.queue_pending > 0 && (
        <div className="alert alert-info">
          ℹ️ {deviceStatus.queue_pending} opération(s) en attente de synchronisation
        </div>
      )}
    </div>
  )
}