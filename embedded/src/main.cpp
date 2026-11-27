// embedded/src/main.cpp

#include <Arduino.h>
#include "display.h"
#include "wifi_manager.h"
#include "cash_manager.h"
#include "heartbeat.h"
#include "../include/config.h"

// Instances globales
Display display;
WiFiManager wifiMgr;
CashManager cashMgr;
Heartbeat heartbeat;

unsigned long lastHeartbeatTime = 0;

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n\n========================================");
  Serial.println("SMART CASH REGISTER - ESP32");
  Serial.println("========================================\n");
  
  // Initialiser affichage
  display.init();
  display.showMessage("Demarrage...", "v1.0.0");
  delay(2000);
  
  // Connexion WiFi
  display.showConnecting();
  if (!wifiMgr.connect()) {
    display.showOfflineMode();
    Serial.println("[Setup] ⚠️  Mode offline activé");
  } else {
    display.showMessage("WiFi OK", "Pret!");
  }
  
  delay(2000);
  display.clear();
}

void loop() {
  // Vérifier connexion WiFi
  wifiMgr.reconnectIfNeeded();
  
  // Envoyer heartbeat toutes les 30 secondes
  unsigned long now = millis();
  if (now - lastHeartbeatTime > (HEARTBEAT_INTERVAL_SEC * 1000)) {
    lastHeartbeatTime = now;
    
    if (wifiMgr.isOnline()) {
      int32_t signal = WiFi.RSSI();
      heartbeat.send(DEVICE_ID, signal);
    }
  }
  
  // Afficher statut
  if (wifiMgr.isOnline()) {
    display.showMessage("WiFi: OK", "Solde: " + String(cashMgr.getBalance()) + " DT");
  } else {
    display.showMessage("WiFi: OFFLINE", "Solde: " + String(cashMgr.getBalance()) + " DT");
  }
  
  delay(5000);
}