// frontend/src/App.jsx

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Header from '@components/layout/Header'
import Sidebar from '@components/layout/Sidebar'
import Footer from '@components/layout/Footer'
import Dashboard from '@pages/Dashboard'
import CashManagement from '@pages/CashManagement'
import Invoices from '@pages/Invoices'
import Checks from '@pages/Checks'
import Inventory from '@pages/Inventory'
import History from '@pages/History'
import Reports from '@pages/Reports'
import NotFound from '@pages/NotFound'
import './App.css'

export default function App() {
  return (
    <Router>
      <div className="app-container">
        <Header />
        <div className="app-content">
          <Sidebar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/cash" element={<CashManagement />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/checks" element={<Checks />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/history" element={<History />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
        <Footer />
      </div>
    </Router>
  )
}