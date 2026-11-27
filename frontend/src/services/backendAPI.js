// frontend/src/services/backendAPI.js

import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8888/functions'

// Créer instance axios
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Intercepteur pour les erreurs
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error('[API Error]', error.response.status, error.response.data)
    } else if (error.request) {
      console.error('[API Error] Pas de réponse du serveur')
    } else {
      console.error('[API Error]', error.message)
    }
    return Promise.reject(error)
  }
)

export const backendAPI = {
  // === CAISSE ===
  openDay: (deviceId) =>
    apiClient.post('/cash/open-day', { device_id: deviceId }),

  addTransaction: (deviceId, transaction) =>
    apiClient.post('/cash/add-transaction', {
      device_id: deviceId,
      ...transaction,
    }),

  getDailyOperations: (date) =>
    apiClient.get(`/cash/get-daily-operations?date=${date}`),

  closeDay: (deviceId) =>
    apiClient.post('/cash/close-day', { device_id: deviceId }),

  // === SYNC ===
  sendHeartbeat: (deviceId, status) =>
    apiClient.post('/sync/heartbeat', {
      device_id: deviceId,
      ...status,
    }),

  getDeviceStatus: (deviceId) =>
    apiClient.get(`/sync/device-status?device_id=${deviceId}`),

  syncQueue: (deviceId, operations) =>
    apiClient.post('/sync/sync-queue', {
      device_id: deviceId,
      operations,
    }),

  // === FACTURES ===
  uploadInvoice: (formData) =>
    apiClient.post('/invoices/upload-invoice', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  listInvoices: () => apiClient.get('/invoices/list-invoices'),

  updateInvoice: (invoiceId, data) =>
    apiClient.post(`/invoices/update-invoice`, {
      invoice_id: invoiceId,
      ...data,
    }),

  // === CHÈQUES ===
  addCheck: (checkData) =>
    apiClient.post('/checks/add-check', checkData),

  listChecks: () => apiClient.get('/checks/list-checks'),

  updateCheck: (checkId, data) =>
    apiClient.post(`/checks/update-check`, {
      check_id: checkId,
      ...data,
    }),

  // === STOCKS ===
  getCurrentStock: () => apiClient.get('/stocks/get-current-stock'),

  updateStock: (productId, quantity) =>
    apiClient.post('/stocks/update-stock', {
      product_id: productId,
      quantity,
    }),

  getStockHistory: () => apiClient.get('/stocks/get-stock-history'),

  // === RAPPORTS ===
  getDailyReport: (date) =>
    apiClient.get(`/reports/daily-report?date=${date}`),

  getMonthlyReport: (month, year) =>
    apiClient.get(`/reports/monthly-report?month=${month}&year=${year}`),
}

export default backendAPI