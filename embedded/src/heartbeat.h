// embedded/src/heartbeat.h

#ifndef HEARTBEAT_H
#define HEARTBEAT_H

#include <HTTPClient.h>
#include "../include/config.h"

class Heartbeat {
private:
  unsigned long lastHeartbeat;
  int queuePending;
  int batteryLevel;
  
public:
  Heartbeat();
  bool send(String deviceId, int32_t wifiSignal);
  void setQueuePending(int count);
  void setBatteryLevel(int level);
  unsigned long getLastHeartbeat();
};

#endif