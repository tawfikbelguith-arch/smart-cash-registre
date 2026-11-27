// frontend/src/components/cash/TransactionForm.jsx

import { useState } from 'react'
import './TransactionForm.css'

export default function TransactionForm({ onSubmit, disabled }) {
  const [formData, setFormData] = useState({
    type_operation: 'AJOUT',
    amount: '',
    description: '',
    mode_paiement: 'ESPECES',
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!formData.amount || formData.amount <= 0) {
      alert('Veuillez entrer un montant valide')
      return
    }

    onSubmit(formData)

    setFormData({
      type_operation: 'AJOUT',
      amount: '',
      description: '',
      mode_paiement: 'ESPECES',
    })
  }

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <h2>Nouvelle Transaction</h2>

      <div className="form-group">
        <label>Type d'opération :</label>
        <select
          name="type_operation"
          value={formData.type_operation}
          onChange={handleChange}
          disabled={disabled}
        >
          <option value="AJOUT">Ajout (caisse)</option>
          <option value="RECETTE">Recette (vente)</option>
          <option value="RETRAIT">Retrait</option>
          <option value="DEPENSE">Dépense</option>
        </select>
      </div>

      <div className="form-group">
        <label>Montant (DT) :</label>
        <input
          type="number"
          name="amount"
          value={formData.amount}
          onChange={handleChange}
          disabled={disabled}
          placeholder="0.00"
          step="0.01"
          min="0"
        />
      </div>

      <div className="form-group">
        <label>Description :</label>
        <input
          type="text"
          name="description"
          value={formData.description}
          onChange={handleChange}
          disabled={disabled}
          placeholder="Optionnel"
        />
      </div>

      <div className="form-group">
        <label>Mode de paiement :</label>
        <select
          name="mode_paiement"
          value={formData.mode_paiement}
          onChange={handleChange}
          disabled={disabled}
        >
          <option value="ESPECES">Espèces</option>
          <option value="CHEQUE">Chèque</option>
          <option value="CARTE">Carte</option>
        </select>
      </div>

      <button type="submit" disabled={disabled} className="btn-submit">
        {disabled ? 'Traitement...' : '✓ Enregistrer'}
      </button>
    </form>
  )
}