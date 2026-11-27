// embedded/src/cash_manager.cpp

#include "cash_manager.h"

CashManager::CashManager() : currentBalance(0), dayOpened(false), currentDay("") {}

void CashManager::openDay(float initialBalance) {
  currentBalance = initialBalance;
  dayOpened = true;
  
  // Générer date du jour (simplifié)
  time_t now = time(nullptr);
  struct tm* timeinfo = localtime(&now);
  char dateStr[11];
  strftime(dateStr, sizeof(dateStr), "%d-%m-%Y", timeinfo);
  currentDay = String(dateStr);
  
  Serial.println("[CashManager] ✓ Journée ouverte: " + currentDay);
  Serial.println("  Solde initial: " + String(currentBalance) + " DT");
}

void CashManager::closeDay() {
  dayOpened = false;
  Serial.println("[CashManager] ✓ Journée fermée");
  Serial.println("  Solde final: " + String(currentBalance) + " DT");
}

bool CashManager::isDayOpened() {
  return dayOpened;
}

bool CashManager::addTransaction(Transaction tx) {
  if (!dayOpened) {
    Serial.println("[CashManager] ✗ Journée non ouverte");
    return false;
  }
  
  if (tx.type == "AJOUT" || tx.type == "RECETTE") {
    currentBalance += tx.amount;
  } else if (tx.type == "RETRAIT" || tx.type == "DEPENSE") {
    if (currentBalance < tx.amount) {
      Serial.println("[CashManager] ✗ Solde insuffisant");
      return false;
    }
    currentBalance -= tx.amount;
  }
  
  Serial.println("[CashManager] ✓ Transaction: " + tx.type + " " + String(tx.amount) + " DT");
  Serial.println("  Nouveau solde: " + String(currentBalance) + " DT");
  
  return true;
}

bool CashManager::subtractAmount(float amount) {
  if (currentBalance < amount) return false;
  currentBalance -= amount;
  return true;
}

float CashManager::getBalance() {
  return currentBalance;
}

String CashManager::getDay() {
  return currentDay;
}

JsonDocument CashManager::transactionToJson(Transaction tx) {
  JsonDocument doc;
  doc["id"] = tx.id;
  doc["type_operation"] = tx.type;
  doc["amount"] = tx.amount;
  doc["description"] = tx.description;
  doc["mode_paiement"] = tx.mode_paiement;
  doc["timestamp"] = tx.timestamp;
  return doc;
}