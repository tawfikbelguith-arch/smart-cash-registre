// embedded/src/heartbeat.cpp

#include "heartbeat.h"

Heartbeat::Heartbeat() : lastHeartbeat(0), queuePending(0), batteryLevel(100) {}

bool Heartbeat::send(String deviceId, int32_t wifiSignal) {
  unsigned long now = millis();
  
  // Envoyer heartbeat seulement toutes les 30 secondes
  if (now - lastHeartbeat < (HEARTBEAT_INTERVAL_SEC * 1000)) {
    return true;
  }
  
  lastHeartbeat = now;
  
  Serial.println("[Heartbeat] Envoi signal de présence...");
  
  HTTPClient http;
  String url = String(BACKEND_URL) + "/sync/heartbeat";
  
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-API-Key", API_KEY);
  
  // Créer JSON payload
  String payload = "{";
  payload += "\"device_id\":\"" + deviceId + "\",";
  payload += "\"timestamp\":\"" + String(now) + "\",";
  payload += "\"queue_pending\":" + String(queuePending) + ",";
  payload += "\"battery\":" + String(batteryLevel) + ",";
  payload += "\"wifi_signal\":" + String(wifiSignal);
  payload += "}";
  
  int httpResponseCode = http.POST(payload);
  
  if (httpResponseCode == 200) {
    Serial.println("[Heartbeat] ✓ Signal envoyé");
    http.end();
    return true;
  } else {
    Serial.println("[Heartbeat] ✗ Erreur " + String(httpResponseCode));
    http.end();
    return false;
  }
}

void Heartbeat::setQueuePending(int count) {
  queuePending = count;
}

void Heartbeat::setBatteryLevel(int level) {
  batteryLevel = level;
}

unsigned long Heartbeat::getLastHeartbeat() {
  return lastHeartbeat;
}