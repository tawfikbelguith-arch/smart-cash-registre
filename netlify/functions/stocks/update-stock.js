// netlify/functions/stocks/update-stock.js

const GoogleSheetsAPI = require('../sheets.js')

exports.handler = async (event) => {
  try {
    if (event.httpMethod !== 'POST') {
      return {
        statusCode: 405,
        body: JSON.stringify({ error: 'Méthode non autorisée' }),
      }
    }

    const { product_name, quantity_change, reason = 'FACTURE', reference_id = '' } = JSON.parse(event.body)

    if (!product_name || quantity_change === undefined) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: 'Paramètres manquants',
        }),
      }
    }

    console.log(`[update-stock] ${product_name}: ${quantity_change} ${reason}`)

    const sheets = GoogleSheetsAPI.getInstance()
    await sheets.authenticate()

    // Vérifier/créer feuille Stocks
    const stocksSheetExists = await sheets.sheetExists('Stocks')
    if (!stocksSheetExists) {
      await sheets.createSheet('Stocks', 500, 6)
      const headers = [
        'ID_Stock',
        'Nom_Produit',
        'Quantite_Actuelle',
        'Unite',
        'Seuil_Alerte',
        'Date_Maj',
      ]
      await sheets.write('Stocks', 'A1:F1', [headers])

      // Ajouter les produits par défaut
      const defaultProducts = [
        ['STOCK-001', 'Poulet', '50', 'kg', '10', new Date().toISOString()],
        ['STOCK-002', 'Viande', '40', 'kg', '10', new Date().toISOString()],
        ['STOCK-003', 'Pommes de terre', '100', 'kg', '20', new Date().toISOString()],
        ['STOCK-004', 'Huile', '20', 'litre', '5', new Date().toISOString()],
        ['STOCK-005', 'Fromage', '10', 'kg', '3', new Date().toISOString()],
        ['STOCK-006', 'Boissons', '200', 'unité', '50', new Date().toISOString()],
      ]

      for (const product of defaultProducts) {
        await sheets.append('Stocks', product)
      }
    }

    // Lire stocks
    const data = await sheets.read('Stocks', 'A:F')
    let productRowIndex = -1
    let currentQuantity = 0

    if (data.length > 1) {
      for (let i = 1; i < data.length; i++) {
        if (data[i][1] === product_name) {
          productRowIndex = i + 1
          currentQuantity = parseFloat(data[i][2])
          break
        }
      }
    }

    if (productRowIndex === -1) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: `Produit ${product_name} non trouvé` }),
      }
    }

    // Calculer nouvelle quantité
    const newQuantity = currentQuantity + quantity_change

    if (newQuantity < 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: 'Quantité insuffisante',
          current: currentQuantity,
          requested: quantity_change,
        }),
      }
    }

    // Mettre à jour
    const updateRow = [data[productRowIndex - 1][0], product_name, newQuantity, data[productRowIndex - 1][3], data[productRowIndex - 1][4], new Date().toISOString()]
    await sheets.write('Stocks', `A${productRowIndex}:F${productRowIndex}`, [updateRow])
    console.log(`[update-stock] ✓ ${product_name}: ${currentQuantity} → ${newQuantity}`)

    // Enregistrer mouvement dans historique
    const historySheetExists = await sheets.sheetExists('Historique_Stocks')
    if (!historySheetExists) {
      await sheets.createSheet('Historique_Stocks', 500, 7)
      const headers = [
        'ID_Movement',
        'ID_Stock',
        'Type_Movement',
        'Quantite',
        'Reference',
        'Date_Movement',
        'Raison',
      ]
      await sheets.write('Historique_Stocks', 'A1:G1', [headers])
    }

    const movementType = quantity_change > 0 ? 'ENTREE' : 'SORTIE'
    const movementRow = [
      `MOV-${Date.now()}`,
      data[productRowIndex - 1][0],
      movementType,
      Math.abs(quantity_change),
      reference_id,
      new Date().toISOString(),
      reason,
    ]

    await sheets.append('Historique_Stocks', movementRow)

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        status: 'OK',
        product: product_name,
        previous_quantity: currentQuantity,
        change: quantity_change,
        new_quantity: newQuantity,
      }),
    }
  } catch (error) {
    console.error('[update-stock] ✗ Erreur:', error.message)
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: 'Erreur interne',
        message: error.message,
      }),
    }
  }
}