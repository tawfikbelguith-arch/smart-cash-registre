// embedded/src/wifi_manager.cpp

#include "wifi_manager.h"

WiFiManager::WiFiManager() : isConnected(false), lastConnectionAttempt(0) {}

bool WiFiManager::connect() {
  Serial.println("[WiFi] Connexion à " + String(WIFI_SSID));
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  
  unsigned long startTime = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - startTime < WIFI_TIMEOUT_MS) {
    delay(500);
    Serial.print(".");
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    isConnected = true;
    Serial.println("\n[WiFi] ✓ Connecté");
    Serial.println("IP: " + WiFi.localIP().toString());
    return true;
  } else {
    isConnected = false;
    Serial.println("\n[WiFi] ✗ Connexion échouée");
    return false;
  }
}

bool WiFiManager::isOnline() {
  return WiFi.status() == WL_CONNECTED;
}

void WiFiManager::disconnect() {
  WiFi.disconnect(true);
  isConnected = false;
  Serial.println("[WiFi] Déconnecté");
}

bool WiFiManager::reconnectIfNeeded() {
  if (isOnline()) {
    return true;
  }
  
  unsigned long now = millis();
  if (now - lastConnectionAttempt > (SYNC_RETRY_INTERVAL_SEC * 1000)) {
    lastConnectionAttempt = now;
    Serial.println("[WiFi] Tentative de reconnexion...");
    return connect();
  }
  
  return false;
}

String WiFiManager::getSignalStrength() {
  int32_t rssi = WiFi.RSSI();
  String quality;
  
  if (rssi >= -50) quality = "Excellent";
  else if (rssi >= -60) quality = "Bon";
  else if (rssi >= -70) quality = "Moyen";
  else if (rssi >= -80) quality = "Faible";
  else quality = "Très faible";
  
  return quality + " (" + String(rssi) + " dBm)";
}

void WiFiManager::printStatus() {
  Serial.println("[WiFi Status]");
  Serial.println("  Connecté: " + String(isOnline() ? "Oui" : "Non"));
  Serial.println("  IP: " + WiFi.localIP().toString());
  Serial.println("  Signal: " + getSignalStrength());
}