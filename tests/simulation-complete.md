# SIMULATION COMPLÈTE - SMART CASH REGISTER

## Objectif
Tester le système complet : ESP32 → Backend → Google Sheets → Dashboard

## Date simulation : 27-11-2026

---

## SCÉNARIO 1 : OUVERTURE JOURNÉE

### Étape 1 : ESP32 appuie sur bouton "Jour"
```
Affichage LCD : "Smart Cash" → "Demarrage..."
```

### Étape 2 : ESP32 envoie request au backend
```
POST /.netlify/functions/cash/open-day
{
  "device_id": "ESP32-CAISSE-001"
}
```

### Étape 3 : Backend
- ✅ Récupère la date : 27-11-2026
- ✅ Crée feuille "27-11-2026" dans Google Sheets
- ✅ Ajoute les en-têtes
- ✅ Enregistre opération OUVERTURE
- ✅ Ajoute à Transactions_Globales
- ✅ Retourne : solde initial = 0 DT

### Étape 4 : ESP32 reçoit réponse
```
Affichage LCD : "Journee OUVERTE" / "Solde: 0 DT"
Serial log : "[CAISSE] ✓ Journée ouverte"
```

### Vérification Google Sheets
- Feuille "27-11-2026" créée ✅
- Ligne 1 : Headers ✅
- Ligne 2 : OUVERTURE, 0 DT ✅
- Feuille "Transactions_Globales" : 1 ligne ✅

---

## SCÉNARIO 2 : AJOUT 100 DT

### Étape 1 : ESP32 appuie sur bouton "Ajout"
```
Affichage LCD : "Montant: __"
Utilisateur tape : 100 (via clavier)
```

### Étape 2 : ESP32 appuie sur OK
```
Crée transaction locale :
{
  "id": "OP-27-11-2026-002",
  "type_operation": "AJOUT",
  "amount": 100,
  "timestamp": "2026-11-27T10:30:45Z"
}
Envoie au backend (si WiFi OK)
```

### Étape 3 : Backend
```
POST /.netlify/functions/cash/add-transaction
Réponse :
{
  "status": "OK",
  "operation_id": "OP-27-11-2026-002",
  "previous_balance": 0,
  "amount": 100,
  "new_balance": 100
}
```

### Étape 4 : ESP32 affiche
```
LCD : "+100 DT" / "Solde: 100 DT"
Serial : "[CAISSE] ✓ AJOUT: +100 DT"
```

### Vérification Google Sheets
- Feuille "27-11-2026" ligne 3 : AJOUT, 100 DT, solde 100 ✅
- Transactions_Globales : nouvelle ligne ✅

---

## SCÉNARIO 3 : RECETTE 500 DT

### Étape 1 : Dashboard → Gestion Caisse → Formulaire
```
Type : RECETTE
Montant : 500
Description : "Vente repas midi"
Mode : ESPECES
```

### Étape 2 : Frontend envoie
```
POST /.netlify/functions/cash/add-transaction
{
  "device_id": "ESP32-CAISSE-001",
  "type_operation": "RECETTE",
  "amount": 500,
  "description": "Vente repas midi",
  "mode_paiement": "ESPECES"
}
```

### Étape 3 : Backend & Sheets
```
Nouveau solde = 100 + 500 = 600 DT
Enregistré dans :
- Feuille 27-11-2026 ligne 4
- Transactions_Globales
```

### Étape 4 : Dashboard affiche
```
Recette du jour : 600 DT ✅
Solde actuel : 600 DT ✅
Ajouts : 100 DT ✅
```

---

## SCÉNARIO 4 : RETRAIT 50 DT

### Étape 1 : ESP32 appuie bouton "Retrait"
```
Affichage : "Montant: __"
Tape : 50
Appuie OK
```

### Étape 2 : Backend vérifie solde
```
600 >= 50 ? OUI ✅
Nouveau solde = 600 - 50 = 550 DT
```

### Résultat
```
LCD : "-50 DT" / "Solde: 550 DT"
Google Sheets feuille 27-11-2026 ligne 5 ✅
```

---

## SCÉNARIO 5 : UPLOAD FACTURE + OCR

### Étape 1 : Dashboard → Factures → Upload
```
Admin sélectionne photo facture.jpg
Clique : "📸 Uploader & Analyser"
```

### Étape 2 : Frontend envoie à backend
```
POST /.netlify/functions/invoices/upload-invoice
Multipart : [photo] + [metadata]
```

### Étape 3 : Backend
- Reçoit photo
- Appelle simulateur OCR
- Extrait :
  - Fournisseur : "Fournisseur ABC"
  - Montant Total : 850.5 DT
  - Lignes :
    * Poulet 1kg : 10 kg @ 50 DT = 500 DT
    * Huile 5L : 5 L @ 70 DT = 350.5 DT

### Étape 4 : Backend enregistre
```
Google Sheets "Factures" :
- FAC-1732689000 | Fournisseur ABC | 850.5 | EN_ATTENTE

Google Sheets "Details_Factures" :
- FAC-1732689000-1 | Poulet | 10 kg | 500
- FAC-1732689000-2 | Huile | 5 L | 350.5
```

### Étape 5 : Dashboard affiche
```
Formulaire pré-rempli avec données OCR
Admin valide → Clique "Valider"
```

### Étape 6 : Backend met à jour stocks
```
POST /.netlify/functions/stocks/update-stock
- Poulet : +10 kg
- Huile : +5 L

Google Sheets "Stocks" :
- Poulet : 50 → 60 kg
- Huile : 20 → 25 L

Google Sheets "Historique_Stocks" :
- Ajout 2 mouvements ENTREE
```

---

## SCÉNARIO 6 : AJOUT CHÈQUE

### Étape 1 : Dashboard → Chèques → Formulaire
```
Montant : 500 DT
Fournisseur : "Fournisseur ABC"
Date présentation : 29-11-2026
```

### Étape 2 : Backend enregistre
```
Google Sheets "Cheques" :
- CHK-1732689120 | 500 | Fournisseur ABC | EN_ATTENTE | 29-11-2026

Google Sheets "Notifications" :
- NOTIF-1732689120 | CHEQUE_AJOUT | "Chèque 500 DT à présenter 29-11-2026"
```

### Étape 3 : Dashboard affiche
```
Alert : "1 Chèque(s) en attente"
Affichage carte chèque avec statut
```

---

## SCÉNARIO 7 : SYNCHRONISATION OFFLINE

### Étape 1 : ESP32 perd WiFi
```
À 15:00 : WiFi down
Les 3 opérations suivantes sont sauvegardées localement :
- RETRAIT 20 DT
- AJOUT 100 DT
- RECETTE 200 DT

Affichage : "Mode Offline"
Queue locale : 3 opérations
```

### Étape 2 : WiFi revient
```
À 15:15 : WiFi up
sync_manager.cpp se réveille
```

### Étape 3 : ESP32 envoie la queue
```
POST /.netlify/functions/sync/sync-queue
{
  "device_id": "ESP32-CAISSE-001",
  "operations": [
    { "id": "OP-27-11-2026-005", "type": "RETRAIT", "amount": 20 },
    { "id": "OP-27-11-2026-006", "type": "AJOUT", "amount": 100 },
    { "id": "OP-27-11-2026-007", "type": "RECETTE", "amount": 200 }
  ]
}
```

### Étape 4 : Backend
```
Vérifie chaque operation_id
- Si existe → Skip (déjà synced)
- Si nouveau → Enregistre

Retour :
{
  "synced": 3,
  "skipped": 0
}
```

### Étape 5 : ESP32
```
Queue locale effacée
Affichage : "WiFi: OK"
Solde recalculé : 550 + (-20) + 100 + 200 = 830 DT
```

### Vérification Google Sheets
- Feuille 27-11-2026 : 3 nouvelles lignes ✅
- Transactions_Globales : 3 nouvelles lignes ✅
- Pas de doublons ✅

---

## SCÉNARIO 8 : HEARTBEAT & MONITORING

### Étape 1 : Toutes les 30 secondes (WiFi OK)
```
ESP32 envoie :
POST /.netlify/functions/sync/heartbeat
{
  "device_id": "ESP32-CAISSE-001",
  "timestamp": "2026-11-27T15:30:00Z",
  "queue_pending": 0,
  "battery": 95,
  "wifi_signal": -55
}
```

### Étape 2 : Backend enregistre
```
Google Sheets "Device_Status" :
- ESP32-CAISSE-001 | 15:30:00 | 0 pending | 95% | -55 dBm | CONNECTED
```

### Étape 3 : Dashboard polling (toutes les 10s)
```
GET /.netlify/functions/sync/device-status?device_id=ESP32-CAISSE-001

Réponse :
{
  "connection_status": "CONNECTED",
  "last_heartbeat": "15:30:00",
  "time_since_heartbeat_seconds": 5,
  "queue_pending": 0,
  "battery_percentage": 95,
  "wifi_signal_dbm": -55
}
```

### Étape 4 : Dashboard affiche
```
🟢 Connecté
Dernière sync : 5s
En attente : 0 opérations
Batterie : 95%
Signal : -55 dBm
```

### Scénario 8b : ESP32 se déconnecte
```
WiFi down à 15:35
Pas de heartbeat envoyé
```

### Dashboard à 15:37 (après 90+ secondes)
```
GET /device-status → time_since_heartbeat = 120s
Affichage change :

🔴 Déconnecté ⚠️
Alerte : "Appareil déconnecté depuis plus de 90 secondes"
```

---

## SCÉNARIO 9 : FERMETURE JOURNÉE

### Étape 1 : Fin de journée (18:00)
```
ESP32 appuie bouton "Jour"
```

### Étape 2 : Backend
```
POST /.netlify/functions/cash/close-day
Calcule bilan :
- Solde initial : 0
- Total recettes : 500 + 200 = 700
- Total retraits : 50 + 20 = 70
- Solde final : 630

Crée la facture bilan
```

### Étape 3 : Google Sheets feuille "27-11-2026"
```
En bas de la feuille :

BILAN JOURNALIER
Heure Ouverture : 08:00
Heure Fermeture : 18:00
Solde Initial : 0
Total Entrées : 700 DT
Total Sorties : 70 DT
Solde Final : 630 DT
```

### Étape 4 : Dashboard
```
H1 affiche :
Recette du jour : 700 DT
Solde actuel : 630 DT
Ajouts : 100 DT
Retraits : 70 DT
```

---

## SCÉNARIO 10 : BILAN MENSUEL

### Backend génère bilan
```
POST /.netlify/functions/reports/monthly-report?month=11&year=2026

Lire tous les jours du mois novembre
Additionner tous les soldes
```

### Google Sheets "Bilan_Mensuel"
```
Novembre 2026
Total Recettes : 2500 DT
Total Dépenses : 850 DT
Total Factures : 3
Total Chèques : 2
Solde Final : 1650 DT
```

### Dashboard Reports
```
Affiche 4 cartes :
- Total Recettes : 2500 DT 🟢
- Total Dépenses : 850 DT 🔴
- Factures : 3
- Chèques : 2

Graphique évolution journalière
Bilans détaillés par jour
```

---

## ✅ RÉSUMÉ SIMULATION

| Composant | Test | Statut |
|-----------|------|--------|
| **ESP32** | Ouverture, ajout, retrait, offline | ✅ |
| **Backend** | Toutes les fonctions CRUD | ✅ |
| **Google Sheets** | Feuilles créées, données enregistrées | ✅ |
| **OCR** | Facture extraite et validée | ✅ |
| **Stocks** | Mises à jour après facture | ✅ |
| **Chèques** | Enregistrement + notifications | ✅ |
| **Synchronisation** | Offline → Online OK | ✅ |
| **Heartbeat** | Monitoring en temps réel | ✅ |
| **Dashboard** | Affichage toutes les données | ✅ |
| **Rapports** | Bilans journaliers et mensuels | ✅ |

---

## LANCEMENT SIMULATION

### 1️⃣ Préparez l'environnement
```bash
cd SMART-CASH-REGISTER

# Terminal 1 : Frontend
cd frontend
npm run dev
# Ouvrez : http://localhost:5173

# Terminal 2 : Wokwi Simulator
# Allez sur https://wokwi.com/projects/new/esp32
# Collez main_wokwi.cpp
```

### 2️⃣ Configurez Google Sheets
```
Créez un classeur : SMART_CASH_DATABASE
Partagez avec votre service account
```

### 3️⃣ Lancez la simulation
```
1. ESP32 Wokwi : Cliquez ▶ Start Simulation
2. Dashboard : Allez à http://localhost:5173
3. Suivez les étapes du scénario ci-dessus
```

### 4️⃣ Vérifiez Google Sheets
```
Après chaque opération :
- Feuille 27-11-2026 : vérifiez la ligne
- Transactions_Globales : vérifiez la ligne
- Device_Status : vérifiez le heartbeat
```

---

## 📊 DONNÉES ATTENDUES DANS GOOGLE SHEETS

Après simulation complète :

### Feuille "27-11-2026"
```
8 opérations :
1. OUVERTURE | 0 DT | Solde: 0
2. AJOUT | 100 DT | Solde: 100
3. RECETTE | 500 DT | Solde: 600
4. RETRAIT | 50 DT | Solde: 550
5. RETRAIT (offline sync) | 20 DT | Solde: 530
6. AJOUT (offline sync) | 100 DT | Solde: 630
7. RECETTE (offline sync) | 200 DT | Solde: 830
```

### Feuille "Factures"
```
1 facture :
FAC-xxx | Fournisseur ABC | 850.5 DT | EN_ATTENTE → VALIDEE
```

### Feuille "Cheques"
```
1 chèque :
CHK-xxx | 500 DT | Fournisseur ABC | EN_ATTENTE | 29-11-2026
```

### Feuille "Stocks"
```
Poulet : 50 → 60 kg
Huile : 20 → 25 L
```

---

## 🎯 SUCCÈS ?

Si tout est ✅ :
- Toutes les feuilles créées
- Toutes les données synchronisées
- Dashboard affiche les bons chiffres
- Pas de doublons
- Synchronisation offline fonctionnelle

**Bravo ! Le système complet fonctionne !** 🎉
