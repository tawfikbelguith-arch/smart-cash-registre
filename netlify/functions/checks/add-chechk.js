// netlify/functions/checks/add-check.js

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
      montant,
      fournisseur,
      date_emission,
      date_presentation,
      facture_associee = '',
    } = JSON.parse(event.body)

    if (!montant || !fournisseur || !date_presentation) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: 'Paramètres manquants',
          required: ['montant', 'fournisseur', 'date_presentation'],
        }),
      }
    }

    console.log(`[add-check] Ajout chèque de ${montant} DT pour ${fournisseur}`)

    const sheets = GoogleSheetsAPI.getInstance()
    await sheets.authenticate()

    // Vérifier feuille Cheques
    const sheetExists = await sheets.sheetExists('Cheques')
    if (!sheetExists) {
      await sheets.createSheet('Cheques', 500, 9)
      const headers = [
        'ID_Cheque',
        'Montant',
        'Fournisseur',
        'Date_Emission',
        'Date_Presentation',
        'Facture_Associee',
        'Statut',
        'Lien_Photo',
        'Notes',
      ]
      await sheets.write('Cheques', 'A1:I1', [headers])
    }

    const checkId = `CHK-${Date.now()}`
    const checkRow = [
      checkId,
      montant,
      fournisseur,
      date_emission || new Date().toISOString().split('T')[0],
      date_presentation,
      facture_associee,
      'EN_ATTENTE',
      '',
      '',
    ]

    await sheets.append('Cheques', checkRow)
    console.log('[add-check] ✓ Chèque enregistré: ' + checkId)

    // Créer notification
    const notificationExists = await sheets.sheetExists('Notifications')
    if (!notificationExists) {
      await sheets.createSheet('Notifications', 500, 7)
      const headers = [
        'ID_Notification',
        'Type',
        'Reference_ID',
        'Message',
        'Date_Creation',
        'Lue',
        'Date_Envoi',
      ]
      await sheets.write('Notifications', 'A1:G1', [headers])
    }

    const notifRow = [
      `NOTIF-${Date.now()}`,
      'CHEQUE_AJOUT',
      checkId,
      `Chèque de ${montant} DT à présenter le ${date_presentation}`,
      new Date().toISOString(),
      'FALSE',
      '',
    ]

    await sheets.append('Notifications', notifRow)

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        status: 'OK',
        check_id: checkId,
        montant,
        fournisseur,
        date_presentation,
      }),
    }
  } catch (error) {
    console.error('[add-check] ✗ Erreur:', error.message)
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: 'Erreur interne',
        message: error.message,
      }),
    }
  }
}