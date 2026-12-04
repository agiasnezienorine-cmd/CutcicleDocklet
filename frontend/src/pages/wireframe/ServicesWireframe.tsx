import { useState, type FormEvent } from 'react';
import { useStore, type ServiceRow } from '../../context/StoreContext';
import styles from './wireframe.module.css';

export function ServicesWireframe() {
  const { services, addService, updateService } = useStore();
  const [editing, setEditing] = useState<ServiceRow | null>(null);
  const [serviceName, setServiceName] = useState('');
  const [price, setPrice] = useState('350');
  const [durationHours, setDurationHours] = useState('2.0');

  const startEdit = (s: ServiceRow) => {
    setEditing(s);
    setServiceName(s.ServiceName);
    setPrice(String(s.Price));
    setDurationHours(String(s.DurationHours));
  };

  const resetForm = () => {
    setEditing(null);
    setServiceName('');
    setPrice('350');
    setDurationHours('2.0');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = editing
      ? await updateService({
          ServiceID: editing.ServiceID,
          ServiceName: serviceName,
          Price: Number(price),
          DurationHours: Number(durationHours),
        })
      : await addService({
          ServiceName: serviceName,
          Price: Number(price),
          DurationHours: Number(durationHours),
        });
    if (res.ok) resetForm();
  };

  return (
    <div>
      <h2>Services &amp; Rates (BR1–BR4)</h2>
      <p className={styles.muted} style={{ marginBottom: 12 }}>
        Standard rate is ₱350 (Removal ₱150). When WithHairService is enabled on an appointment,
        nail services use ₱300 unit price (BR4).
      </p>

      <div className={styles.row}>
        <div className={`${styles.col} ${styles.box}`}>
          <h3>Service Catalog</h3>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>ServiceName</th>
                <th>Price</th>
                <th>DurationHours</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.ServiceID}>
                  <td>#{s.ServiceID}</td>
                  <td>{s.ServiceName}</td>
                  <td>₱{s.Price}</td>
                  <td>{s.DurationHours} hrs</td>
                  <td>
                    <button type="button" className={styles.btn} onClick={() => startEdit(s)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={`${styles.col} ${styles.box}`}>
          <h3>{editing ? `Edit Service #${editing.ServiceID}` : '+ Add Service'}</h3>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label htmlFor="svc-name">ServiceName (unique) *</label>
              <input
                id="svc-name"
                className={styles.input}
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="svc-price">Price (&gt; 0) *</label>
              <input
                id="svc-price"
                type="number"
                step="0.01"
                className={styles.input}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="svc-dur">DurationHours (&gt; 0) *</label>
              <input
                id="svc-dur"
                type="number"
                step="0.5"
                className={styles.input}
                value={durationHours}
                onChange={(e) => setDurationHours(e.target.value)}
                required
              />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className={styles.btnPrimary}>
                {editing ? 'Update Service' : 'Add Service'}
              </button>
              {editing ? (
                <button type="button" className={styles.btn} onClick={resetForm}>
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
