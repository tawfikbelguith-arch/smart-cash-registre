// netlify/functions/utils/ocrExtract.js

const vision = require('@google-cloud/vision')
const fs = require('fs')
const path = require('path')

/**
 * Classe OCR pour extraction données factures
 * Utilise Google Vision API pour :
 * - Détection texte
 * - Localisation montants
 * - Extraction lignes produits
 * - Fournisseur
 */
class OCRExtractor {
  constructor() {
    this.client = new vision.ImageAnnotatorClient({
      keyFilename: process.env.GOOGLE_VISION_KEY_PATH,
    })
  }

  /**
   * Extrait données d'une image facture
   * @param {string} imageBase64 - Image en base64
   * @returns {Promise<Object>} Données extraites
   */
  async extractFromBase64(imageBase64) {
    try {
      console.log('[OCR] Extraction à partir de base64...')

      const request = {
        image: {
          content: imageBase64,
        },
        features: [
          {
            type: 'TEXT_DETECTION', // Détection texte
          },
          {
            type: 'DOCUMENT_TEXT_DETECTION', // Format document
          },
        ],
      }

      const [result] = await this.client.annotateImage(request)
      const fullText = result.fullTextAnnotation

      if (!fullText) {
        console.log('[OCR] ✗ Aucun texte détecté')
        return this.getDefaultData()
      }

      const text = fullText.text
      console.log('[OCR] Texte brut détecté :\n' + text)

      // Parser les données
      const extractedData = this.parseInvoiceText(text)

      console.log('[OCR] ✓ Extraction réussie')
      return extractedData
    } catch (error) {
      console.error('[OCR] ✗ Erreur:', error.message)
      return this.getDefaultData()
    }
  }

  /**
   * Parse le texte brut pour extraire données structurées
   * @param {string} text - Texte de la facture
   * @returns {Object} Données structurées
   */
  parseInvoiceText(text) {
    const lines = text.split('\n').map((l) => l.trim()).filter((l) => l.length > 0)

    return {
      fournisseur: this.extractFournisseur(lines),
      dateFacture: this.extractDate(lines),
      montantTotal: this.extractMontantTotal(lines),
      lignes: this.extractLignes(lines),
    }
  }

  /**
   * Extrait le fournisseur
   * Heuristique : première ligne ou ligne avec "Facture de", "SARL", "EIRL", etc.
   */
  extractFournisseur(lines) {
    for (const line of lines) {
      // Cherche patterns courants
      if (
        line.match(/^(Facture de|SARL|EIRL|SAS|SPRL|Fournisseur|Entreprise)/i)
      ) {
        return line.replace(/(Facture de|Entreprise|Fournisseur)\s*/i, '').trim()
      }

      // Si ligne sans chiffres et sans mot-clé système
      if (
        !line.match(/^\d/) &&
        !line.match(/^(Montant|Total|TOTAL|FACTURE|Date|Quantité|Unit)/i)
      ) {
        return line
      }
    }

    return 'Fournisseur Inconnu'
  }

  /**
   * Extrait la date (cherche patterns : DD/MM/YYYY ou YYYY-MM-DD)
   */
  extractDate(lines) {
    const dateRegex = /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}|\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2})/
    for (const line of lines) {
      const match = line.match(dateRegex)
      if (match) {
        return match[0]
      }
    }
    return new Date().toISOString().split('T')[0]
  }

  /**
   * Extrait le montant total
   * Cherche : "TOTAL", "Total", "À payer", montant le plus grand
   */
  extractMontantTotal(lines) {
    let maxMontant = 0
    let totalLine = null

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]

      // Cherche "TOTAL"
      if (line.match(/^(TOTAL|Total|MONTANT TOTAL)/i)) {
        // Le montant peut être sur la même ligne ou la suivante
        const montantMatch = line.match(/[\d.,]+\s*(DT|€|$|£)?$/i)
        if (montantMatch) {
          totalLine = montantMatch[0]
        } else if (i + 1 < lines.length) {
          const nextLine = lines[i + 1]
          const nextMatch = nextLine.match(/^[\d.,]+/)
          if (nextMatch) {
            totalLine = nextMatch[0]
          }
        }
      }

      // Extrait tous les montants pour trouver le maximum
      const montants = line.match(/[\d]+[.,][\d]{2}/g)
      if (montants) {
        montants.forEach((m) => {
          const value = parseFloat(m.replace(',', '.'))
          if (value > maxMontant) {
            maxMontant = value
          }
        })
      }
    }

    // Si ligne TOTAL trouvée, utilise cette valeur
    if (totalLine) {
      const parsed = parseFloat(totalLine.match(/[\d.]+/)[0])
      return isNaN(parsed) ? maxMontant : parsed
    }

    return maxMontant || 0
  }

  /**
   * Extrait les lignes de produits
   * Pattern : Produit | Quantité | Unité | Prix unitaire | Total
   */
  extractLignes(lines) {
    const lignes = []
    let enLignesSection = false

    for (const line of lines) {
      // Détecte début section "Articles", "Produits", etc.
      if (line.match(/^(Articles|Produits|Désignation|Description)/i)) {
        enLignesSection = true
        continue
      }

      // Détecte fin section (TOTAL, montant, etc.)
      if (enLignesSection && line.match(/^(TOTAL|Total|Montant|Net)/i)) {
        break
      }

      if (enLignesSection) {
        // Parse ligne produit
        // Format attendu : Nom | Qté | Unit | PrixUnit | Total
        const tokens = line.split(/\s{2,}|\t|/)
        if (tokens.length >= 3) {
          const quantiteMatch = tokens.find((t) => t.match(/^\d+([.,]\d+)?$/))
          const prixMatch = tokens.find((t) => t.match(/\d+[.,]\d{2}$/))

          if (quantiteMatch && prixMatch) {
            lignes.push({
              produit: tokens[0],
              quantite: parseFloat(quantiteMatch.replace(',', '.')),
              unite: 'kg', // À détecter mieux
              prixUnitaire: parseFloat(prixMatch.replace(',', '.')),
              prixTotal: parseFloat(prixMatch.replace(',', '.')),
            })
          }
        }
      }
    }

    return lignes.length > 0 ? lignes : this.getDefaultLignes()
  }

  /**
   * Données par défaut si extraction échoue
   */
  getDefaultData() {
    return {
      fournisseur: 'Fournisseur À Vérifier',
      dateFacture: new Date().toISOString().split('T')[0],
      montantTotal: 0,
      lignes: [],
    }
  }

  /**
   * Lignes par défaut
   */
  getDefaultLignes() {
    return [
      {
        produit: 'Article 1',
        quantite: 1,
        unite: 'kg',
        prixUnitaire: 0,
        prixTotal: 0,
      },
    ]
  }
}

module.exports = OCRExtractor