// embedded/src/display.h

#ifndef DISPLAY_H
#define DISPLAY_H

#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include "../include/config.h"

class Display {
private:
  LiquidCrystal_I2C lcd;
  
public:
  Display();
  void init();
  void showMessage(String line1, String line2 = "");
  void showBalance(float balance);
  void showTransaction(String type, float amount);
  void clear();
  void showWelcome();
  void showGoodbye();
  void showError(String error);
  void showConnecting();
  void showOfflineMode();
};

#endif