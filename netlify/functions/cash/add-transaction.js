// netlify/functions/cash/add-transaction.js

const GoogleSheetsAPI = require('../sheets.js')
const { v4: uuidv4 } = require('uuid')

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
      type_operation, // "AJOUT" | "RECETTE" | "RETRAIT" | "DEPENSE"
      amount,
      description,
      mode_paiement = 'ESPECES',
      reference_externe = '',
    } = JSON.parse(event.body)

    // Validations
    if (!device_id || !type_operation || amount === undefined) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: 'Paramètres manquants',
          required: ['device_id', 'type_operation', 'amount'],
        }),
      }
    }

    if (amount < 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Montant doit être positif' }),
      }
    }

    console.log(
      `[add-transaction] ${type_operation} de ${amount} DT pour ${device_id}`
    )

    const sheets = GoogleSheetsAPI.getInstance()
    await sheets.authenticate()

    // Générer nom feuille du jour
    const today = new Date()
    const dayString = `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`

    // Vérifier que feuille du jour existe
    const sheetExists = await sheets.sheetExists(dayString)
    if (!sheetExists) {
      return {
        statusCode: 404,
        body: JSON.stringify({
          error: 'Journée non ouverte',
          message: `Ouvrez d'abord la journée ${dayString}`,
        }),
      }
    }

    // Lire toutes les opérations du jour
    const data = await sheets.read(dayString, 'A:I')

    if (data.length < 2) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: 'Pas d\'opération d\'ouverture',
          message: 'Ouvrez la journée d\'abord',
        }),
      }
    }

    // Récupérer le dernier solde (dernière ligne, colonne Solde_Apres)
    const lastRow = data[data.length - 1]
    let currentBalance = parseFloat(lastRow[8]) || 0

    // Vérifier solde suffisant pour retrait
    if ((type_operation === 'RETRAIT' || type_operation === 'DEPENSE') && currentBalance < amount) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: 'Solde insuffisant',
          current_balance: currentBalance,
          requested_amount: amount,
        }),
      }
    }

    // Calculer nouveau solde
    let newBalance = currentBalance
    if (type_operation === 'AJOUT' || type_operation === 'RECETTE') {
      newBalance += amount
    } else if (type_operation === 'RETRAIT' || type_operation === 'DEPENSE') {
      newBalance -= amount
    }

    // Créer ID opération unique
    const operationId = `OP-${dayString}-${Date.now()}`
    const timestamp = new Date().toISOString()

    // Créer la ligne de transaction
    const transactionRow = [
      operationId,
      timestamp,
      type_operation,
      description || '',
      type_operation === 'AJOUT' || type_operation === 'RECETTE' ? amount : '',
      type_operation === 'RETRAIT' || type_operation === 'DEPENSE' ? amount : '',
      mode_paiement,
      reference_externe,
      newBalance,
      'ESP32',
      'SYNCED',
    ]

    // Ajouter à feuille du jour
    await sheets.append(dayString, transactionRow)
    console.log(`[add-transaction] ✓ Enregistré dans ${dayString}`)

    // Ajouter à Transactions_Globales
    const globalRow = [
      operationId,
      dayString,
      timestamp,
      type_operation,
      description || '',
      type_operation === 'AJOUT' || type_operation === 'RECETTE' ? amount : '',
      type_operation === 'RETRAIT' || type_operation === 'DEPENSE' ? amount : '',
      mode_paiement,
      reference_externe,
      newBalance,
      'ESP32',
      'SYNCED',
    ]

    await sheets.append('Transactions_Globales', globalRow)
    console.log(`[add-transaction] ✓ Ajouté à Transactions_Globales`)

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        status: 'OK',
        operation_id: operationId,
        previous_balance: currentBalance,
        amount,
        operation_type: type_operation,
        new_balance: newBalance,
        timestamp,
      }),
    }
  } catch (error) {
    console.error('[add-transaction] ✗ Erreur:', error.message)
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: 'Erreur interne',
        message: error.message,
      }),
    }
  }
}