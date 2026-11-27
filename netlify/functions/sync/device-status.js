// netlify/functions/sync/device-status.js

const GoogleSheetsAPI = require('../sheets.js')

exports.handler = async (event) => {
  try {
    if (event.httpMethod !== 'GET') {
      return {
        statusCode: 405,
        body: JSON.stringify({ error: 'Méthode non autorisée' }),
      }
    }

    const { device_id } = event.queryStringParameters || {}

    if (!device_id) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: 'device_id manquant',
          example: '?device_id=ESP32-CAISSE-001',
        }),
      }
    }

    console.log(`[device-status] Demande de statut pour ${device_id}`)

    const sheets = GoogleSheetsAPI.getInstance()
    await sheets.authenticate()

    // Vérifier que feuille Device_Status existe
    const sheetExists = await sheets.sheetExists('Device_Status')
    if (!sheetExists) {
      return {
        statusCode: 404,
        body: JSON.stringify({
          status: 'UNKNOWN',
          message: 'Pas de Device_Status encore',
        }),
      }
    }

    // Lire la feuille
    const data = await sheets.read('Device_Status', 'A:H')

    // Trouver le device
    let deviceData = null
    if (data.length > 1) {
      for (let i = 1; i < data.length; i++) {
        if (data[i][0] === device_id) {
          deviceData = data[i]
          break
        }
      }
    }

    if (!deviceData) {
      return {
        statusCode: 404,
        body: JSON.stringify({
          status: 'UNKNOWN',
          message: `Device ${device_id} non trouvé`,
        }),
      }
    }

    // Analyser le dernier heartbeat
    const lastHeartbeat = new Date(deviceData[1])
    const now = new Date()
    const deltaSeconds = Math.floor((now - lastHeartbeat) / 1000)

    // Statut de connexion : connecté si heartbeat < 90 secondes
    const isConnected = deltaSeconds < 90
    const connectionStatus = isConnected ? 'CONNECTED' : 'DISCONNECTED'

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        device_id,
        connection_status: connectionStatus,
        last_heartbeat: deviceData[1],
        time_since_heartbeat_seconds: deltaSeconds,
        queue_pending: parseInt(deviceData[3]) || 0,
        battery_percentage: parseInt(deviceData[4]) || 0,
        wifi_signal_dbm: parseInt(deviceData[5]) || 0,
        last_sync: deviceData[2] || 'N/A',
        server_timestamp: now.toISOString(),
      }),
    }
  } catch (error) {
    console.error('[device-status] ✗ Erreur:', error.message)
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: 'Erreur interne',
        message: error.message,
      }),
    }
  }
}