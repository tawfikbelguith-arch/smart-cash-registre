// frontend/src/pages/Invoices.jsx

import { useState } from 'react'
import './Invoices.css'

export default function Invoices() {
  const [invoices, setInvoices] = useState([
    {
      id: 'FAC-001',
      date: '2026-11-27',
      fournisseur: 'Fournisseur A',
      montant: 500,
      statut: 'VALIDEE',
    },
    {
      id: 'FAC-002',
      date: '2026-11-26',
      fournisseur: 'Fournisseur B',
      montant: 1200,
      statut: 'EN_ATTENTE',
    },
  ])

  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  const handleFileChange = (e) => {
    setFile(e.target.files[0])
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file) {
      alert('Sélectionnez une facture')
      return
    }

    setUploading(true)
    // Simuler upload
    setTimeout(() => {
      setUploading(false)
      alert('Facture uploadée et analysée par OCR')
      setFile(null)
    }, 2000)
  }

  return (
    <div className="invoices-page">
      <h1>Gestion des Factures</h1>

      {/* Upload form */}
      <div className="upload-section">
        <h2>Ajouter une Facture</h2>
        <form onSubmit={handleUpload} className="upload-form">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
          />
          <button type="submit" disabled={uploading || !file}>
            {uploading ? 'Traitement OCR...' : '📸 Uploader & Analyser'}
          </button>
        </form>
      </div>

      {/* Invoices list */}
      <div className="invoices-list">
        <h2>Factures Enregistrées</h2>
        <div className="invoice-grid">
          {invoices.map((inv) => (
            <div key={inv.id} className="invoice-card">
              <div className="invoice-header">
                <h3>{inv.id}</h3>
                <span className={`status ${inv.statut.toLowerCase()}`}>
                  {inv.statut === 'VALIDEE' ? '✓' : '⏳'} {inv.statut}
                </span>
              </div>
              <p><strong>Fournisseur :</strong> {inv.fournisseur}</p>
              <p><strong>Date :</strong> {inv.date}</p>
              <p><strong>Montant :</strong> {inv.montant} DT</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}