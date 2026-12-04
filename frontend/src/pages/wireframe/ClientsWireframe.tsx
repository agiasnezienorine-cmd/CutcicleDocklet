import { useState, type FormEvent } from 'react';
import { useStore, type CustomerRow } from '../../context/StoreContext';
import styles from './wireframe.module.css';

export function ClientsWireframe() {
  const {
    customers,
    appointments,
    payments,
    addCustomer,
    updateCustomer,
    getAppointmentTotal,
    getAppointmentPaid,
  } = useStore();

  const [selectedId, setSelectedId] = useState<number>(customers[0]?.CustomerID ?? 1);
  const [editing, setEditing] = useState<CustomerRow | null>(null);

  // Add/Edit Form state
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [allergies, setAllergies] = useState('');
  const [preferences, setPreferences] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const selectedCustomer = customers.find((c) => c.CustomerID === selectedId) ?? customers[0];

  const startEdit = (c: CustomerRow) => {
    setEditing(c);
    setFullName(c.FullName);
    setAddress(c.Address);
    setContactNo(c.ContactNo);
    setAllergies(c.Allergies);
    setPreferences(c.Preferences);
    setSpecialRequests(c.SpecialRequests);
  };

  const resetForm = () => {
    setEditing(null);
    setFullName('');
    setAddress('');
    setContactNo('');
    setAllergies('');
    setPreferences('');
    setSpecialRequests('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = editing
      ? await updateCustomer({
          CustomerID: editing.CustomerID,
          FullName: fullName,
          Address: address,
          ContactNo: contactNo,
          Allergies: allergies,
          Preferences: preferences,
          SpecialRequests: specialRequests,
        })
      : await addCustomer({
          FullName: fullName,
          Address: address,
          ContactNo: contactNo,
          Allergies: allergies,
          Preferences: preferences,
          SpecialRequests: specialRequests,
        });

    if (res.ok) {
      resetForm();
    }
  };

  const clientAppointments = selectedCustomer
    ? appointments.filter((a) => a.CustomerID === selectedCustomer.CustomerID)
    : [];

  return (
    <div>
      <h2>Clients Directory (BR5)</h2>
      <p className={styles.muted} style={{ marginBottom: 12 }}>
        Allergies default to &quot;None&quot; if left blank. FullName and Address are required.
      </p>

      <div className={styles.row}>
        {/* Left: Client List */}
        <div className={`${styles.col} ${styles.box}`}>
          <h3>Customers ({customers.length})</h3>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Address</th>
                <th>Allergies</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr
                  key={c.CustomerID}
                  style={{
                    background:
                      selectedCustomer?.CustomerID === c.CustomerID ? '#f0f0f0' : 'transparent',
                  }}
                >
                  <td>
                    <strong>{c.FullName}</strong>
                    <div className={styles.muted}>{c.ContactNo || 'No contact'}</div>
                  </td>
                  <td>{c.Address}</td>
                  <td>{c.Allergies}</td>
                  <td>
                    <button
                      type="button"
                      className={styles.btn}
                      onClick={() => setSelectedId(c.CustomerID)}
                      style={{ marginRight: 4 }}
                    >
                      View
                    </button>
                    <button type="button" className={styles.btn} onClick={() => startEdit(c)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Right: Add / Edit Form */}
        <div className={`${styles.col} ${styles.box}`}>
          <h3>{editing ? `Edit Client: ${editing.FullName}` : '+ Add Client'}</h3>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label htmlFor="c-name">FullName *</label>
              <input
                id="c-name"
                className={styles.input}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="c-address">Address *</label>
              <input
                id="c-address"
                className={styles.input}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="c-contact">ContactNo</label>
              <input
                id="c-contact"
                className={styles.input}
                value={contactNo}
                onChange={(e) => setContactNo(e.target.value)}
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="c-allergies">Allergies (defaults to &quot;None&quot;)</label>
              <input
                id="c-allergies"
                className={styles.input}
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="None"
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="c-prefs">Preferences</label>
              <input
                id="c-prefs"
                className={styles.input}
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="c-req">SpecialRequests</label>
              <input
                id="c-req"
                className={styles.input}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className={styles.btnPrimary}>
                {editing ? 'Update Client' : 'Save Client'}
              </button>
              {editing ? (
                <button type="button" className={styles.btn} onClick={resetForm}>
                  Cancel Edit
                </button>
              ) : null}
            </div>
          </form>
        </div>
      </div>

      {/* Bottom: Selected Client Details & Visit/Payment History */}
      {selectedCustomer ? (
        <div className={styles.box}>
          <h3>
            Client Details &amp; History — {selectedCustomer.FullName}
          </h3>
          <p className={styles.muted}>
            <strong>Allergies:</strong> {selectedCustomer.Allergies} |{' '}
            <strong>Preferences:</strong> {selectedCustomer.Preferences || '—'} |{' '}
            <strong>Special Requests:</strong> {selectedCustomer.SpecialRequests || '—'}
          </p>

          <table className={styles.table}>
            <thead>
              <tr>
                <th>Appt ID</th>
                <th>Date &amp; Time</th>
                <th>Source</th>
                <th>Status</th>
                <th>Total Due</th>
                <th>Paid / Methods</th>
              </tr>
            </thead>
            <tbody>
              {clientAppointments.map((a) => {
                const apptPayments = payments.filter((p) => p.AppointmentID === a.AppointmentID);
                return (
                  <tr key={a.AppointmentID}>
                    <td>#{a.AppointmentID}</td>
                    <td>{a.ApptDateTime.replace('T', ' ')}</td>
                    <td>{a.BookingSource}</td>
                    <td>{a.Status}</td>
                    <td>₱{getAppointmentTotal(a.AppointmentID)}</td>
                    <td>
                      ₱{getAppointmentPaid(a.AppointmentID)} (
                      {apptPayments.map((p) => `${p.Method} ₱${p.Amount}`).join(', ') || 'Unpaid'})
                    </td>
                  </tr>
                );
              })}
              {clientAppointments.length === 0 ? (
                <tr>
                  <td colSpan={6}>No appointment history for this client yet.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
