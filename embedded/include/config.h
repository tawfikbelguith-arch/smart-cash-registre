// embedded/include/config.h

#ifndef CONFIG_H
#define CONFIG_H

// ============================================
// PINS GPIO
// ============================================
#define PIN_LCD_SDA 21          // I2C SDA pour écran LCD
#define PIN_LCD_SCL 22          // I2C SCL pour écran LCD
#define PIN_KEYPAD_ROW1 32      // Clavier matriciel
#define PIN_KEYPAD_ROW2 33
#define PIN_KEYPAD_ROW3 25
#define PIN_KEYPAD_ROW4 26
#define PIN_KEYPAD_COL1 27
#define PIN_KEYPAD_COL2 14
#define PIN_KEYPAD_COL3 12
#define PIN_KEYPAD_COL4 13

#define PIN_BUTTON_DAY 35       // Bouton jour ouvert/fermé
#define PIN_BUTTON_ADD 34       // Bouton ajout
#define PIN_BUTTON_RETRAIT 39   // Bouton retrait
#define PIN_BUTTON_CONFIRM 36   // Bouton confirmation

// ============================================
// WIFI & RÉSEAU
// ============================================
#define WIFI_SSID "YOUR_WIFI_NAME"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"
#define WIFI_TIMEOUT_MS 20000

// ============================================
// BACKEND & API
// ============================================
#define BACKEND_URL "https://your-site.netlify.app/.netlify/functions"
#define DEVICE_ID "ESP32-CAISSE-001"
#define API_KEY "YOUR_ESP32_SECRET_API_KEY"
#define API_TIMEOUT_MS 30000

// ============================================
// HEARTBEAT & SYNC
// ============================================
#define HEARTBEAT_INTERVAL_SEC 30
#define DEVICE_TIMEOUT_SEC 90
#define SYNC_RETRY_INTERVAL_SEC 10
#define SYNC_MAX_RETRIES 3

// ============================================
// STOCKAGE LOCAL (SPIFFS)
// ============================================
#define SPIFFS_QUEUE_FILE "/queue.json"
#define SPIFFS_STATE_FILE "/state.json"
#define MAX_QUEUE_SIZE 100

// ============================================
// DISPLAY LCD 16x2
// ============================================
#define LCD_ADDRESS 0x27
#define LCD_COLS 16
#define LCD_ROWS 2

// ============================================
// TIMEOUTS
// ============================================
#define HTTP_TIMEOUT_MS 30000
#define SERIAL_TIMEOUT_MS 5000

#endif