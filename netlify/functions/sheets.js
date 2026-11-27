// netlify/functions/sheets.js

const { google } = require('googleapis')
const { JWT } = require('google-auth-library')

/**
 * Classe utilitaire pour interagir avec Google Sheets
 * Gère authentification, lecture, écriture, création feuilles
 */
class GoogleSheetsAPI {
  constructor() {
    this.spreadsheetId = process.env.VITE_GOOGLE_SHEETS_ID
    this.serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
    
    // Récupère la clé encodée en Base64 depuis .env
    const encodedKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY
    this.serviceAccountKey = JSON.parse(
      Buffer.from(encodedKey, 'base64').toString('utf-8')
    )
    
    this.sheetsAPI = null
    this.authClient = null
  }

  /**
   * Initialise l'authentification JWT
   */
  async authenticate() {
    if (this.authClient) return this.authClient

    try {
      this.authClient = new JWT({
        email: this.serviceAccountEmail,
        key: this.serviceAccountKey.private_key,
        scopes: [
          'https://www.googleapis.com/auth/spreadsheets',
          'https://www.googleapis.com/auth/drive',
        ],
      })

      this.sheetsAPI = google.sheets({
        version: 'v4',
        auth: this.authClient,
      })

      console.log('[Sheets API] ✓ Authentification réussie')
      return this.authClient
    } catch (error) {
      console.error('[Sheets API] ✗ Erreur authentification:', error.message)
      throw new Error(`Authentification Google Sheets échouée: ${error.message}`)
    }
  }

  /**
   * Lit une plage de cellules
   * @param {string} sheetName - Nom de la feuille
   * @param {string} range - Plage (ex: "A1:Z100")
   * @returns {Promise<Array>} Tableau des valeurs
   */
  async read(sheetName, range = null) {
    try {
      await this.authenticate()

      const rangeToRead = range ? `'${sheetName}'!${range}` : `'${sheetName}'`

      const response = await this.sheetsAPI.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: rangeToRead,
      })

      return response.data.values || []
    } catch (error) {
      console.error(`[Sheets API] ✗ Erreur lecture ${sheetName}:`, error.message)
      throw new Error(`Impossible de lire ${sheetName}: ${error.message}`)
    }
  }

  /**
   * Écrit des données dans une plage de cellules
   * @param {string} sheetName - Nom de la feuille
   * @param {string} range - Plage (ex: "A1:Z100")
   * @param {Array} values - Tableau 2D des valeurs
   * @returns {Promise<Object>} Réponse Google Sheets
   */
  async write(sheetName, range, values) {
    try {
      await this.authenticate()

      const rangeToWrite = `'${sheetName}'!${range}`

      const response = await this.sheetsAPI.spreadsheets.values.update({
        spreadsheetId: this.spreadsheetId,
        range: rangeToWrite,
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values,
        },
      })

      console.log(`[Sheets API] ✓ ${response.data.updatedCells} cellules mises à jour`)
      return response.data
    } catch (error) {
      console.error(`[Sheets API] ✗ Erreur écriture ${sheetName}:`, error.message)
      throw new Error(`Impossible d'écrire dans ${sheetName}: ${error.message}`)
    }
  }

  /**
   * Ajoute une ligne à la fin d'une feuille
   * @param {string} sheetName - Nom de la feuille
   * @param {Array} row - Ligne à ajouter
   * @returns {Promise<Object>} Réponse Google Sheets
   */
  async append(sheetName, row) {
    try {
      await this.authenticate()

      const response = await this.sheetsAPI.spreadsheets.values.append({
        spreadsheetId: this.spreadsheetId,
        range: `'${sheetName}'!A:Z`,
        valueInputOption: 'USER_ENTERED',
        insertDataOption: 'INSERT_ROWS',
        requestBody: {
          values: [row],
        },
      })

      console.log(`[Sheets API] ✓ Ligne ajoutée à ${sheetName}`)
      return response.data
    } catch (error) {
      console.error(`[Sheets API] ✗ Erreur append ${sheetName}:`, error.message)
      throw new Error(`Impossible d'ajouter à ${sheetName}: ${error.message}`)
    }
  }

  /**
   * Crée une nouvelle feuille
   * @param {string} sheetName - Nom de la nouvelle feuille
   * @param {number} rows - Nombre de lignes (défaut: 100)
   * @param {number} cols - Nombre de colonnes (défaut: 26)
   * @returns {Promise<number>} ID de la feuille créée
   */
  async createSheet(sheetName, rows = 100, cols = 26) {
    try {
      await this.authenticate()

      const response = await this.sheetsAPI.spreadsheets.batchUpdate({
        spreadsheetId: this.spreadsheetId,
        requestBody: {
          requests: [
            {
              addSheet: {
                properties: {
                  title: sheetName,
                  gridProperties: {
                    rowCount: rows,
                    columnCount: cols,
                  },
                },
              },
            },
          ],
        },
      })

      const sheetId = response.data.replies[0].addSheet.properties.sheetId
      console.log(`[Sheets API] ✓ Feuille créée: ${sheetName} (ID: ${sheetId})`)
      return sheetId
    } catch (error) {
      console.error(`[Sheets API] ✗ Erreur création feuille ${sheetName}:`, error.message)
      throw new Error(`Impossible de créer feuille ${sheetName}: ${error.message}`)
    }
  }

  /**
   * Récupère la liste de toutes les feuilles
   * @returns {Promise<Array>} Tableau des noms de feuilles
   */
  async listSheets() {
    try {
      await this.authenticate()

      const response = await this.sheetsAPI.spreadsheets.get({
        spreadsheetId: this.spreadsheetId,
        fields: 'sheets.properties',
      })

      const sheets = response.data.sheets.map((s) => s.properties.title)
      console.log(`[Sheets API] ✓ ${sheets.length} feuilles trouvées`)
      return sheets
    } catch (error) {
      console.error('[Sheets API] ✗ Erreur listage feuilles:', error.message)
      throw new Error(`Impossible de lister les feuilles: ${error.message}`)
    }
  }

  /**
   * Vérifie si une feuille existe
   * @param {string} sheetName - Nom à vérifier
   * @returns {Promise<boolean>}
   */
  async sheetExists(sheetName) {
    try {
      const sheets = await this.listSheets()
      return sheets.includes(sheetName)
    } catch (error) {
      console.error('[Sheets API] ✗ Erreur vérification feuille:', error.message)
      return false
    }
  }

  /**
   * Exporte la classe pour utilisation dans d'autres fonctions
   */
  static getInstance() {
    if (!GoogleSheetsAPI.instance) {
      GoogleSheetsAPI.instance = new GoogleSheetsAPI()
    }
    return GoogleSheetsAPI.instance
  }
}

// Export pour utilisation dans les autres fonctions
module.exports = GoogleSheetsAPI