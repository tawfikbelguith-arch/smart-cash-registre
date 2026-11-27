// frontend/src/pages/Inventory.jsx

import { useState } from 'react'
import './Inventory.css'

export default function Inventory() {
  const [stocks, setStocks] = useState([
    { id: 1, produit: 'Poulet', quantite: 25, unite: 'kg', seuil: 10 },
    { id: 2, produit: 'Viande', quantite: 15, unite: 'kg', seuil: 10 },
    { id: 3, produit: 'Pommes de terre', quantite: 50, unite: 'kg', seuil: 20 },
    { id: 4, produit: 'Huile', quantite: 8, unite: 'litre', seuil: 5 },
    { id: 5, produit: 'Fromage', quantite: 5, unite: 'kg', seuil: 3 },
    { id: 6, produit: 'Boissons', quantite: 100, unite: 'unité', seuil: 50 },
  ])

  const isLowStock = (quantite, seuil) => quantite <= seuil

  return (
    <div className="inventory-page">
      <h1>Gestion des Stocks</h1>

      <div className="stock-table">
        <table>
          <thead>
            <tr>
              <th>Produit</th>
              <th>Quantité</th>
              <th>Unité</th>
              <th>Seuil</th>
              <th>État</th>
            </tr>
          </thead>
          <tbody>
            {stocks.map((stock) => (
              <tr key={stock.id} className={isLowStock(stock.quantite, stock.seuil) ? 'low-stock' : ''}>
                <td>{stock.produit}</td>
                <td>{stock.quantite}</td>
                <td>{stock.unite}</td>
                <td>{stock.seuil}</td>
                <td>
                  {isLowStock(stock.quantite, stock.seuil) ? (
                    <span className="badge-warning">⚠️ Bas</span>
                  ) : (
                    <span className="badge-ok">✓ OK</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}