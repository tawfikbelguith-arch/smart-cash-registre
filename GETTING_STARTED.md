# 🚀 Guide Démarrage Rapide

## 5 minutes pour faire tourner le système

### Étape 1 : Cloner le repo

```bash
git clone <votre-repo>
cd SMART-CASH-REGISTER
```

### Étape 2 : Frontend

```bash
cd frontend
npm install
npm run dev
```

Ouvrez : **http://localhost:5173**

Vous verrez :
- ✅ Dashboard avec KPI
- ✅ Statut ESP32 (Déconnecté pour le moment)
- ✅ Menu latéral

### Étape 3 : Simulateur ESP32

1. Allez sur : https://wokwi.com/projects/new/esp32
2. Collez le code de `embedded/src/main_wokwi.cpp`
3. Cliquez **▶ Start Simulation**
4. Cliquez sur les boutons virtuels

Vous devriez voir :
- ✅ Affichage LCD : "Smart Cash"
- ✅ Logs en bas : "[CAISSE] ✓ Journée ouverte"

### Étape 4 : Configuration Google Sheets (optionnel pour MVP)

Pour synchroniser avec Google Sheets :

1. Allez sur https://console.cloud.google.com
2. Créez un projet
3. Activez "Google Sheets API"
4. Créez un Service Account
5. Téléchargez la clé JSON
6. Encodez en Base64 : `base64 key.json`
7. Remplissez `.env.local` :

```env
VITE_GOOGLE_SHEETS_ID=YOUR_SHEET_ID
GOOGLE_SERVICE_ACCOUNT_EMAIL=sa@project.iam.gserviceaccount.com
GOOGLE_SERVICE_ACCOUNT_KEY=YOUR_BASE64_KEY
```

### Étape 5 : Testez un scénario simple

#### Via ESP32 (Wokwi)

1. Cliquez bouton **"Jour"** → Journée ouvre
2. Cliquez bouton **"Ajout"** → +100 DT
3. Cliquez bouton **"Retrait"** → -50 DT
4. Cliquez bouton **"Jour"** à nouveau → Journée ferme

Regardez la console Wokwi et le Dashboard React

#### Via Dashboard

1. Allez à http://localhost:5173/cash
2. Cliquez **"📂 Ouvrir Journée"**
3. Remplissez le formulaire : Type=RECETTE, Montant=500
4. Cliquez **"✓ Enregistrer"**
5. Vérifiez le "Solde actuel" change

### Résultat attendu

Dashboard montre :
```
Recette du jour : 500 DT (ou plus)
Solde actuel : 500 DT (ou calcul)
Ajouts : 100 DT
Retraits : 50 DT
```

Logs console :
```
[CAISSE] ✓ Journée ouverte
[CAISSE] ✓ AJOUT: +100 DT
[CAISSE] ✓ RETRAIT: -50 DT
[CAISSE] ✓ Journée fermée
```

---

## Prochaines étapes

1. **Intégrer Google Sheets** : Remplissez `.env.local` avec vraies clés
2. **Tester OCR** : Upload une facture sur `/invoices`
3. **Tester offline** : Arrêtez WiFi dans Wokwi, continuez les opérations
4. **Déployer** : `npm run build` et push sur Netlify

---

## Troubleshooting rapide

| Erreur | Fix |
|--------|-----|
| "Port 5173 already in use" | `npm run dev -- --port 5174` |
| "Cannot find module 'react'" | `cd frontend && npm install` |
| "Build failed in Wokwi" | Cliquez "INSTALL LIBRARY" |
| "Dashboard affiche erreur API" | C'est normal, backend pas configuré |

---

## Support rapide

- **Docs complètes** : Voir `README.md`
- **Simulation** : Voir `tests/simulation-complete.md`
- **API** : Voir `docs/API_DOCUMENTATION.md`

---

**Bon développement ! 🚀**