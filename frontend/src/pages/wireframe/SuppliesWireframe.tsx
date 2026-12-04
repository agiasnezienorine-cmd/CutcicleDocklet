import { useState, type FormEvent } from 'react';
import { useStore } from '../../context/StoreContext';
import styles from './wireframe.module.css';

export function SuppliesWireframe() {
  const {
    supplies,
    suppliers,
    lowStockSupplies,
    addSupply,
    toggleSupplyActive,
    logPurchase,
    logSupplyUsage,
  } = useStore();

  // Add Supply
  const [supplyName, setSupplyName] = useState('');
  const [brand, setBrand] = useState('');
  const [reorderLevel, setReorderLevel] = useState('2');

  // Log Purchase
  const [supplierId, setSupplierId] = useState<number>(suppliers[0]?.SupplierID ?? 1);
  const [purchaseDate, setPurchaseDate] = useState('2026-12-02');
  const [purSupplyId, setPurSupplyId] = useState<number>(supplies[0]?.SupplyID ?? 1);
  const [purQty, setPurQty] = useState('2');
  const [purUnitCost, setPurUnitCost] = useState('150');

  // Log Usage
  const [useSupplyId, setUseSupplyId] = useState<number>(supplies[0]?.SupplyID ?? 1);
  const [useDate, setUseDate] = useState('2026-12-02');
  const [useQty, setUseQty] = useState('1');
  const [useReason, setUseReason] = useState('');

  const handleAddSupply = async (e: FormEvent) => {
    e.preventDefault();
    const res = await addSupply({
      SupplyName: supplyName,
      Brand: brand,
      ReorderLevel: Number(reorderLevel),
    });
    if (res.ok) {
      setSupplyName('');
      setBrand('');
    }
  };

  const handlePurchase = (e: FormEvent) => {
    e.preventDefault();
    logPurchase({
      SupplierID: supplierId,
      PurchaseDate: purchaseDate,
      SupplyID: purSupplyId,
      Quantity: Number(purQty),
      UnitCost: Number(purUnitCost),
    });
  };

  const handleUsage = async (e: FormEvent) => {
    e.preventDefault();
    const res = await logSupplyUsage({
      SupplyID: useSupplyId,
      UsageDate: useDate,
      QuantityUsed: Number(useQty),
      Reason: useReason,
    });
    if (res.ok) setUseReason('');
  };

  return (
    <div>
      <h2>Supplies, Purchases &amp; Usage (BR13–BR17)</h2>
      <p className={styles.muted} style={{ marginBottom: 12 }}>
        Active supplies with Quantity ≤ ReorderLevel appear in Low-Supply Alerts ({lowStockSupplies.length} active).
        Inactive supplies stay usable until Quantity reaches 0 (BR14).
      </p>

      <div className={styles.box}>
        <h3>Supply Inventory ({supplies.length})</h3>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>SupplyName</th>
              <th>Brand</th>
              <th>Quantity</th>
              <th>ReorderLevel</th>
              <th>IsActive (BR14)</th>
              <th>Alert Status</th>
            </tr>
          </thead>
          <tbody>
            {supplies.map((s) => {
              const isLow = s.IsActive && s.Quantity <= s.ReorderLevel;
              return (
                <tr key={s.SupplyID}>
                  <td>#{s.SupplyID}</td>
                  <td>{s.SupplyName}</td>
                  <td>{s.Brand}</td>
                  <td>
                    <strong>{s.Quantity}</strong>
                  </td>
                  <td>{s.ReorderLevel}</td>
                  <td>
                    <button
                      type="button"
                      className={styles.btn}
                      onClick={() => toggleSupplyActive(s.SupplyID)}
                    >
                      {s.IsActive ? 'Active (Restocking)' : 'Inactive (No Restock)'}
                    </button>
                  </td>
                  <td>{isLow ? <span className={styles.badge}>LOW STOCK</span> : 'OK'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className={styles.row}>
        {/* + Log Purchase */}
        <div className={`${styles.col} ${styles.box}`}>
          <h3>+ Log Purchase (BR15 / BR17)</h3>
          <form onSubmit={handlePurchase}>
            <div className={styles.formGroup}>
              <label htmlFor="pur-sup">Supplier (Shopee)</label>
              <select
                id="pur-sup"
                className={styles.select}
                value={supplierId}
                onChange={(e) => setSupplierId(Number(e.target.value))}
              >
                {suppliers.map((sup) => (
                  <option key={sup.SupplierID} value={sup.SupplierID}>
                    {sup.SupplierName} ({sup.Platform})
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="pur-item">Supply</label>
              <select
                id="pur-item"
                className={styles.select}
                value={purSupplyId}
                onChange={(e) => setPurSupplyId(Number(e.target.value))}
              >
                {supplies.map((s) => (
                  <option key={s.SupplyID} value={s.SupplyID}>
                    {s.SupplyName} (On hand: {s.Quantity})
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.row}>
              <div className={`${styles.col} ${styles.formGroup}`}>
                <label htmlFor="pur-date">Date</label>
                <input
                  id="pur-date"
                  type="date"
                  className={styles.input}
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  required
                />
              </div>
              <div className={`${styles.col} ${styles.formGroup}`}>
                <label htmlFor="pur-qty">Quantity</label>
                <input
                  id="pur-qty"
                  type="number"
                  className={styles.input}
                  value={purQty}
                  onChange={(e) => setPurQty(e.target.value)}
                  required
                />
              </div>
              <div className={`${styles.col} ${styles.formGroup}`}>
                <label htmlFor="pur-cost">UnitCost (₱)</label>
                <input
                  id="pur-cost"
                  type="number"
                  step="0.01"
                  className={styles.input}
                  value={purUnitCost}
                  onChange={(e) => setPurUnitCost(e.target.value)}
                  required
                />
              </div>
            </div>
            <button type="submit" className={styles.btnPrimary}>
              Log Purchase (+Stock &amp; Expense)
            </button>
          </form>
        </div>

        {/* - Log Usage */}
        <div className={`${styles.col} ${styles.box}`}>
          <h3>− Log Usage (BR13 / BR16)</h3>
          <form onSubmit={handleUsage}>
            <div className={styles.formGroup}>
              <label htmlFor="use-item">Supply</label>
              <select
                id="use-item"
                className={styles.select}
                value={useSupplyId}
                onChange={(e) => setUseSupplyId(Number(e.target.value))}
              >
                {supplies.map((s) => (
                  <option key={s.SupplyID} value={s.SupplyID}>
                    {s.SupplyName} (On hand: {s.Quantity})
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.row}>
              <div className={`${styles.col} ${styles.formGroup}`}>
                <label htmlFor="use-date">Date</label>
                <input
                  id="use-date"
                  type="date"
                  className={styles.input}
                  value={useDate}
                  onChange={(e) => setUseDate(e.target.value)}
                  required
                />
              </div>
              <div className={`${styles.col} ${styles.formGroup}`}>
                <label htmlFor="use-qty">QuantityUsed</label>
                <input
                  id="use-qty"
                  type="number"
                  className={styles.input}
                  value={useQty}
                  onChange={(e) => setUseQty(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="use-reason">Reason (required)</label>
              <input
                id="use-reason"
                className={styles.input}
                value={useReason}
                onChange={(e) => setUseReason(e.target.value)}
                placeholder="e.g. Client softgel set / spilled"
              />
            </div>
            <button type="submit" className={styles.btnPrimary}>
              Deduct Stock
            </button>
          </form>
        </div>

        {/* + New Supply */}
        <div className={`${styles.col} ${styles.box}`}>
          <h3>+ Add New Supply</h3>
          <form onSubmit={handleAddSupply}>
            <div className={styles.formGroup}>
              <label htmlFor="new-sup-name">SupplyName *</label>
              <input
                id="new-sup-name"
                className={styles.input}
                value={supplyName}
                onChange={(e) => setSupplyName(e.target.value)}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="new-sup-brand">Brand</label>
              <input
                id="new-sup-brand"
                className={styles.input}
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="new-sup-reorder">ReorderLevel</label>
              <input
                id="new-sup-reorder"
                type="number"
                className={styles.input}
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
              />
            </div>
            <button type="submit" className={styles.btnPrimary}>
              Add Supply
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
