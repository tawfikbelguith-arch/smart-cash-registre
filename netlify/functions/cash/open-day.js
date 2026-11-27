// netlify/functions/cash/open-day.js

const GoogleSheetsAPI = require('../sheets.js')
const { v4: uuidv4 } = require('uuid')

/**
 * Ouvre une journée de caisse
 * POST /.netlify/functions/cash/open-day
 */
exports.handler = async (event) => {
  try {
    // Vérifier la méthode HTTP
    if (event.httpMethod !== 'POST') {
      return {
        statusCode: 405,
        body: JSON.stringify({ error: 'Méthode non autorisée' }),
      }
    }

    // Parser le payload
    const { device_id } = JSON.parse(event.body)

    if (!device_id) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'device_id manquant' }),
      }
    }

    console.log(`[open-day] Demande d'ouverture pour ${device_id}`)

    // Initialiser l'API Sheets
    const sheets = GoogleSheetsAPI.getInstance()
    await sheets.authenticate()

    // 1. Générer le nom de la feuille du jour (ex: "27-11-2026")
    const today = new Date()
    const dayString = `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`
    console.log(`[open-day] Date du jour: ${dayString}`)

    // 2. Vérifier si la feuille du jour existe
    const sheetExists = await sheets.sheetExists(dayString)

    let initialBalance = 0

    if (!sheetExists) {
      console.log(`[open-day] Création de la feuille ${dayString}`)

      // Créer la feuille
      await sheets.createSheet(dayString, 100, 11)

      // Ajouter les en-têtes
      const headers = [
        'ID_Operation',
        'Timestamp',
        'Type_Operation',
        'Description',
        'Montant_Entree',
        'Montant_Sortie',
        'Mode_Paiement',
        'Reference_Externe',
        'Solde_Apres',
        'Utilisateur',
        'Statut_Sync',
      ]

      await sheets.write(dayString, 'A1:K1', [headers])
      console.log(`[open-day] ✓ En-têtes créés`)

      initialBalance = 0
    } else {
      console.log(`[open-day] Feuille ${dayString} existe déjà`)

      // Récupérer le solde final d'hier (dernière ligne)
      const data = await sheets.read(dayString, 'A:I')

      if (data.length > 1) {
        // Si des données existent, vérifier si déjà ouvert
        const lastRow = data[data.length - 1]
        const lastOperation = lastRow[2] // Type_Operation

        if (lastOperation === 'OUVERTURE') {
          console.error(`[open-day] ✗ Journée déjà ouverte`)
          return {
            statusCode: 409,
            body: JSON.stringify({
              error: 'Journée déjà ouverte',
              message: 'Une ouverture est déjà en cours pour aujourd\'hui',
            }),
          }
        }

        // Récupérer le solde du jour précédent
        const yesterdaySheetList = await sheets.listSheets()
        if (yesterdaySheetList.length > 1) {
          const yesterdaySheet = yesterdaySheetList[yesterdaySheetList.length - 2]
          const yesterdayData = await sheets.read(yesterdaySheet, 'A:I')

          if (yesterdayData.length > 1) {
            const lastYesterdayRow = yesterdayData[yesterdayData.length - 1]
            initialBalance = parseFloat(lastYesterdayRow[8]) || 0 // Solde_Apres
          }
        }
      }
    }

    // 3. Créer l'opération OUVERTURE
    const operationId = `OP-${dayString}-001`
    const timestamp = new Date().toISOString()
    const openingRow = [
      operationId,
      timestamp,
      'OUVERTURE',
      'Ouverture de journée',
      '',
      '',
      'SYSTEM',
      '',
      initialBalance,
      'SYSTEM',
      'SYNCED',
    ]

    // 4. Ajouter l'opération à la feuille du jour
    await sheets.append(dayString, openingRow)
    console.log(`[open-day] ✓ Opération OUVERTURE enregistrée`)

    // 5. Ajouter à Transactions_Globales
    const globalRow = [
      operationId,
      dayString,
      timestamp,
      'OUVERTURE',
      'Ouverture de journée',
      '',
      '',
      'SYSTEM',
      '',
      initialBalance,
      'SYSTEM',
      'SYNCED',
    ]

    await sheets.append('Transactions_Globales', globalRow)
    console.log(`[open-day] ✓ Ajouté à Transactions_Globales`)

    // 6. Retourner la réponse
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        status: 'OK',
        message: 'Journée ouverte avec succès',
        date: dayString,
        operation_id: operationId,
        initial_balance: initialBalance,
        timestamp,
      }),
    }
  } catch (error) {
    console.error('[open-day] ✗ Erreur:', error.message)
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: 'Erreur interne',
        message: error.message,
      }),
    }
  }
}