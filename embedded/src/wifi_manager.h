// embedded/src/wifi_manager.h

#ifndef WIFI_MANAGER_H
#define WIFI_MANAGER_H

#include <WiFi.h>
#include <HTTPClient.h>
#include "../include/config.h"

class WiFiManager {
private:
  bool isConnected;
  unsigned long lastConnectionAttempt;
  
public:
  WiFiManager();
  bool connect();
  bool isOnline();
  void disconnect();
  bool reconnectIfNeeded();
  String getSignalStrength();
  void printStatus();
};

#endif