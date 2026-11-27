// netlify/functions/invoices/upload-invoice.js

const GoogleSheetsAPI = require('../sheets.js')
const { v4: uuidv4 } = require('uuid')

/**
 * Upload facture + OCR extraction
 * POST /.netlify/functions/invoices/upload-invoice
 * 
 * Simule extraction OCR (en prod: Google Vision API)
 */
exports.handler = async (event) => {
  try {
    if (event.httpMethod !== 'POST') {
      return {
        statusCode: 405,
        body: JSON.stringify({ error: 'Méthode non autorisée' }),
      }
    }

    const body = JSON.parse(event.body)
    const { base64Image, filename } = body

    if (!base64Image) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Image manquante' }),
      }
    }

    console.log('[upload-invoice] Upload facture: ' + filename)

    // Simulation OCR (en prod: appel Google Vision API)
    const extractedData = simulateOCR(filename)

    // Créer ID facture unique
    const invoiceId = `FAC-${Date.now()}`
    const timestamp = new Date().toISOString()

    // Enregistrer dans Sheets
    const sheets = GoogleSheetsAPI.getInstance()
    await sheets.authenticate()

    // Vérifier que feuille "Factures" existe
    const sheetExists = await sheets.sheetExists('Factures')
    if (!sheetExists) {
      await sheets.createSheet('Factures', 500, 7)
      const headers = [
        'ID_Facture',
        'Date_Creation',
        'Fournisseur',
        'Montant_Total',
        'Statut',
        'Lien_Photo',
        'Date_Validation',
      ]
      await sheets.write('Factures', 'A1:G1', [headers])
    }

    // Ajouter facture à Sheets
    const invoiceRow = [
      invoiceId,
      timestamp,
      extractedData.fournisseur,
      extractedData.montantTotal,
      'EN_ATTENTE',
      `Google Drive URL (simulated)`,
      '',
    ]

    await sheets.append('Factures', invoiceRow)
    console.log('[upload-invoice] ✓ Facture enregistrée: ' + invoiceId)

    // Ajouter les lignes de facture
    const detailsSheetExists = await sheets.sheetExists('Details_Factures')
    if (!detailsSheetExists) {
      await sheets.createSheet('Details_Factures', 500, 8)
      const headers = [
        'ID_Detail',
        'ID_Facture',
        'Numero_Ligne',
        'Produit',
        'Quantite',
        'Unite',
        'Prix_Unitaire',
        'Prix_Total',
      ]
      await sheets.write('Details_Factures', 'A1:H1', [headers])
    }

    for (let i = 0; i < extractedData.lignes.length; i++) {
      const ligne = extractedData.lignes[i]
      const detailRow = [
        `${invoiceId}-${i + 1}`,
        invoiceId,
        i + 1,
        ligne.produit,
        ligne.quantite,
        ligne.unite,
        ligne.prixUnitaire,
        ligne.prixTotal,
      ]
      await sheets.append('Details_Factures', detailRow)
    }

    console.log('[upload-invoice] ✓ Détails facture enregistrés')

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        status: 'OK',
        invoice_id: invoiceId,
        extracted_data: extractedData,
        message: 'Facture extraite par OCR. Vérifiez et validez.',
      }),
    }
  } catch (error) {
    console.error('[upload-invoice] ✗ Erreur:', error.message)
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: 'Erreur interne',
        message: error.message,
      }),
    }
  }
}

/**
 * Simule l'extraction OCR (remplacer par Google Vision en prod)
 */
function simulateOCR(filename) {
  return {
    fournisseur: 'Fournisseur ABC',
    dateFacture: '2026-11-27',
    montantTotal: 850.5,
    lignes: [
      {
        produit: 'Poulet 1kg',
        quantite: 10,
        unite: 'kg',
        prixUnitaire: 50,
        prixTotal: 500,
      },
      {
        produit: 'Huile 5L',
        quantite: 5,
        unite: 'litre',
        prixUnitaire: 70,
        prixTotal: 350.5,
      },
    ],
  }
}