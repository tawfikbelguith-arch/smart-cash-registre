// netlify/functions/sync/heartbeat.js

const GoogleSheetsAPI = require('../sheets.js')

exports.handler = async (event) => {
  try {
    if (event.httpMethod !== 'POST') {
      return {
        statusCode: 405,
        body: JSON.stringify({ error: 'Méthode non autorisée' }),
      }
    }

    const {
      device_id,
      timestamp,
      queue_pending = 0,
      battery = 100,
      wifi_signal = -60,
    } = JSON.parse(event.body)

    if (!device_id || !timestamp) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: 'Paramètres manquants',
          required: ['device_id', 'timestamp'],
        }),
      }
    }

    console.log(
      `[heartbeat] Signal de ${device_id} - Queue: ${queue_pending}, Battery: ${battery}%, Signal: ${wifi_signal} dBm`
    )

    // Stocker le heartbeat dans une feuille "Device_Status"
    const sheets = GoogleSheetsAPI.getInstance()
    await sheets.authenticate()

    // Vérifier que la feuille Device_Status existe
    const sheetExists = await sheets.sheetExists('Device_Status')
    if (!sheetExists) {
      await sheets.createSheet('Device_Status', 1000, 8)
      const headers = [
        'Device_ID',
        'Last_Heartbeat',
        'Last_Sync',
        'Queue_Pending',
        'Battery',
        'Wifi_Signal',
        'Status',
        'Timestamp_Recorded',
      ]
      await sheets.write('Device_Status', 'A1:H1', [headers])
      console.log('[heartbeat] ✓ Feuille Device_Status créée')
    }

    // Lire la feuille pour vérifier si device existe
    const data = await sheets.read('Device_Status', 'A:H')
    let deviceRowIndex = -1

    if (data.length > 1) {
      for (let i = 1; i < data.length; i++) {
        if (data[i][0] === device_id) {
          deviceRowIndex = i + 1 // Les numéros de ligne Sheets commencent à 1
          break
        }
      }
    }

    const now = new Date().toISOString()

    if (deviceRowIndex > 0) {
      // Mettre à jour la ligne existante
      const updateRow = [
        device_id,
        timestamp,
        '',
        queue_pending,
        battery,
        wifi_signal,
        'CONNECTED',
        now,
      ]
      await sheets.write(
        'Device_Status',
        `A${deviceRowIndex}:H${deviceRowIndex}`,
        [updateRow]
      )
      console.log(
        `[heartbeat] ✓ Mise à jour ligne ${deviceRowIndex} pour ${device_id}`
      )
    } else {
      // Ajouter nouvelle ligne
      const newRow = [
        device_id,
        timestamp,
        '',
        queue_pending,
        battery,
        wifi_signal,
        'CONNECTED',
        now,
      ]
      await sheets.append('Device_Status', newRow)
      console.log(`[heartbeat] ✓ Nouveau device enregistré: ${device_id}`)
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        status: 'OK',
        message: 'Heartbeat reçu',
        server_timestamp: now,
      }),
    }
  } catch (error) {
    console.error('[heartbeat] ✗ Erreur:', error.message)
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: 'Erreur interne',
        message: error.message,
      }),
    }
  }
}