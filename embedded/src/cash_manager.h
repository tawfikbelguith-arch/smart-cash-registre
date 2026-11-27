// embedded/src/cash_manager.h

#ifndef CASH_MANAGER_H
#define CASH_MANAGER_H

#include <ArduinoJson.h>

struct Transaction {
  String id;
  String type;        // "AJOUT", "RECETTE", "RETRAIT", "DEPENSE"
  float amount;
  String description;
  String mode_paiement;
  unsigned long timestamp;
};

class CashManager {
private:
  float currentBalance;
  bool dayOpened;
  String currentDay;
  
public:
  CashManager();
  
  // Gestion jour
  void openDay(float initialBalance);
  void closeDay();
  bool isDayOpened();
  
  // Opérations
  bool addTransaction(Transaction tx);
  bool subtractAmount(float amount);
  
  // Getters
  float getBalance();
  String getDay();
  
  // Sérialisation
  JsonDocument transactionToJson(Transaction tx);
};

#endif