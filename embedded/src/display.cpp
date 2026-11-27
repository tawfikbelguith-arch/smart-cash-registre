// embedded/src/display.cpp

#include "display.h"

Display::Display() : lcd(LCD_ADDRESS, LCD_COLS, LCD_ROWS) {}

void Display::init() {
  Wire.begin(PIN_LCD_SDA, PIN_LCD_SCL);
  lcd.init();
  lcd.backlight();
  Serial.println("[Display] ✓ Initialisé");
}

void Display::showMessage(String line1, String line2) {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(line1.substring(0, 16));
  
  if (line2.length() > 0) {
    lcd.setCursor(0, 1);
    lcd.print(line2.substring(0, 16));
  }
}

void Display::showBalance(float balance) {
  String msg = "Solde: " + String(balance, 2) + " DT";
  showMessage("--- CAISSE ---", msg);
}

void Display::showTransaction(String type, float amount) {
  String line1 = type;
  String line2 = String(amount, 2) + " DT";
  showMessage(line1, line2);
}

void Display::clear() {
  lcd.clear();
}

void Display::showWelcome() {
  showMessage("Bonjour!", "Pret a commencer");
}

void Display::showGoodbye() {
  showMessage("Bonne Nuit!", "Journee fermee");
}

void Display::showError(String error) {
  showMessage("ERREUR!", error);
}

void Display::showConnecting() {
  showMessage("WiFi...", "Connexion...");
}

void Display::showOfflineMode() {
  showMessage("Mode Offline", "Queue locale");
}