# 🏪 Smart Cash Register - Système de Caisse Intelligente

## Vue d'ensemble

**Smart Cash Register** est un système complet de gestion de caisse pour restaurant, combinant :

- **ESP32 embarqué** : Caisse physique avec écran LCD, clavier, boutons
- **Dashboard React** : Interface web d'administration (recettes, stocks, factures, chèques)
- **Backend Netlify Functions** : API serverless pour synchronisation
- **Google Sheets** : Base de données centrale avec historique complet
- **Google Vision OCR** : Extraction automatique des factures
- **Monitoring IoT** : Surveillance en temps réel de la caisse physique

## Stack Technologique

### Frontend
- React 18 + Vite
- React Router pour navigation
- Recharts pour graphiques
- Axios pour requêtes API

### Backend
- Netlify Functions (Node.js)
- Google Sheets API
- Google Drive API
- Google Vision API (OCR)

### Embarqué
- ESP32 (C++ / Arduino)
- PlatformIO
- WiFi + HTTPS
- SPIFFS (stockage local)

### Base de données
- Google Sheets (source unique)
- 10 feuilles (jour, global, factures, chèques, stocks, etc.)

## Architecture

```
┌─────────────────────────────────┐
│      Dashboard React            │
│  - 7 pages (caisse, factures,   │
│    chèques, stocks, etc.)       │
└──────────────┬──────────────────┘
               │ HTTPS
               ▼
┌─────────────────────────────────┐
│   Netlify Functions (Backend)   │
│  - 20+ endpoints                │
│  - Sync Google Sheets/Drive     │
│  - OCR extraction               │
└──────────────┬──────────────────┘
               │
        ┌──────┴──────┐
        ▼             ▼
  ┌──────────┐   ┌──────────────┐
  │  Google  │   │   Google     │
  │  Sheets  │   │   Drive API  │
  │   (BDD)  │   │  (photos)    │
  └──────────┘   └──────────────┘
        ▲
        │
        └──────────┐
                   │ HTTPS
        ┌──────────▼──────────┐
        │      ESP32          │
        │  - Écran LCD        │
        │  - Clavier          │
        │  - 4 Boutons        │
        │  - WiFi             │
        │  - SPIFFS (queue)   │
        └─────────────────────┘
```

## Installation

### 1. Prérequis
- Node.js 18+
- Python 3.x (pour PlatformIO)
- Git
- Compte Google (Sheets, Drive, Vision API)
- Compte Netlify

### 2. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

Ouvrez : http://localhost:5173

### 3. Setup Backend (Local)

Utilisez Netlify CLI :

```bash
npm install -g netlify-cli
netlify dev
```

### 4. Setup ESP32 (Simulateur)

Allez sur https://wokwi.com/projects/new/esp32 et collez `embedded/src/main_wokwi.cpp`

### 5. Configuration Google Sheets

```
1. Créez un projet Google Cloud
2. Activez Sheets API + Drive API + Vision API
3. Créez un Service Account
4. Téléchargez la clé JSON
5. Encodez-la en Base64
6. Remplissez .env.local
```

## Utilisation

### Scenario Complet

Voir : `tests/simulation-complete.md`

Résumé :
1. ESP32 ouvre journée
2. Utilisateur ajoute/retire montants
3. Admin upload factures (OCR)
4. Admin ajoute chèques
5. Stocks mis à jour
6. Journée fermée
7. Dashboard affiche rapports

### Pages Dashboard

| Page | Rôle |
|------|------|
| **Dashboard** | Vue d'ensemble KPI + statut ESP32 |
| **Gestion Caisse** | Formulaires pour transactions |
| **Factures** | Upload + OCR + validation |
| **Chèques** | Suivi écheances |
| **Stocks** | Inventaire + mouvements |
| **Historique** | Transactions complètes |
| **Rapports** | Bilans journaliers/mensuels |

## Déploiement

### Production

```bash
# Frontend
cd frontend
npm run build
# Deploy sur Netlify

# Backend
netlify deploy --prod
```

## Structure Google Sheets

Classeur unique : `SMART_CASH_DATABASE`

```
27-11-2026 (journée du jour)
├─ Colonnes : ID_Op, Timestamp, Type, Montant, Solde...
└─ Bilan auto en bas de feuille

Transactions_Globales (toutes les opérations)
Factures + Details_Factures
Cheques
Stocks + Historique_Stocks
Notifications
Device_Status (heartbeat ESP32)
Bilan_Mensuel (consolidation)
```

## Synchronisation Offline

L'ESP32 fonctionne en mode offline :

1. **Si WiFi OK** : Les opérations sont envoyées immédiatement
2. **Si WiFi down** : Sauvegarde en SPIFFS (mémoire non-volatile)
3. **WiFi revient** : Envoi batch de la queue sans doublon

Chaque opération a un ID unique : `OP-DATE-TIMESTAMP`

## Monitoring IoT

Le Dashboard affiche en temps réel :

- 🟢 / 🔴 Statut connexion ESP32
- ⏱ Dernière synchronisation
- 📦 Opérations en attente
- 🔋 Batterie
- 📶 Signal WiFi

Heartbeat envoyé tous les 30 secondes (si WiFi OK)

## Développement

### Ajouter une nouvelle fonction backend

```javascript
// netlify/functions/cash/my-function.js
exports.handler = async (event) => {
  // Code
  return {
    statusCode: 200,
    body: JSON.stringify({ ... })
  }
}
```

### Ajouter une nouvelle page frontend

```javascript
// frontend/src/pages/MyPage.jsx
export default function MyPage() {
  return <div>...</div>
}

// Ajouter route dans App.jsx
<Route path="/mypage" element={<MyPage />} />
```

## Tests

Lancer la simulation :

```bash
# Terminal 1 : Frontend
cd frontend && npm run dev

# Terminal 2 : Wokwi (https://wokwi.com)
# Lancez le simulateur

# Terminal 3 : Vérifiez Google Sheets
# Ouvrez SMART_CASH_DATABASE
```

## Troubleshooting

| Problème | Solution |
|----------|----------|
| **ESP32 ne se connecte pas WiFi** | Vérifiez SSID/password dans config.h |
| **Erreur Google Sheets API** | Vérifiez Service Account + API activée |
| **Frontend erreur 404** | Vérifiez que backend tourne sur http://localhost:8888 |
| **OCR ne fonctionne pas** | Utilisez le simulateur (pas Google Vision en local) |

## Documentation

- `docs/ARCHITECTURE.md` - Vue d'ensemble système
- `docs/GOOGLE_SHEETS_SCHEMA.md` - Schéma feuilles
- `docs/API_DOCUMENTATION.md` - Endpoints backend
- `docs/ESP32_SETUP.md` - Instructions ESP32
- `docs/IOT_MONITORING.md` - Système monitoring

## Support

Pour questions ou bugs : tawfik.belguith@ensi-uma.tn

## Licence

MIT

---

**Fait avec ❤️ pour le cours IoT & Systèmes Embarqués**