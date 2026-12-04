import { useState, type FormEvent } from 'react';
import { useStore, type PaymentMethod } from '../../context/StoreContext';
import styles from './wireframe.module.css';

export function PaymentsWireframe() {
  const {
    appointments,
    customers,
    payments,
    refunds,
    addPayment,
    addRefund,
    getAppointmentTotal,
    getAppointmentPaid,
    getPaymentRefunded,
  } = useStore();

  // Payment Form
  const [apptId, setApptId] = useState<number>(appointments[0]?.AppointmentID ?? 101);
  const [payDate, setPayDate] = useState('2026-12-02');
  const [payAmount, setPayAmount] = useState('100');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('GCash');

  // Refund Form
  const [paymentId, setPaymentId] = useState<number>(payments[0]?.PaymentID ?? 301);
  const [refDate, setRefDate] = useState('2026-12-02');
  const [refAmount, setRefAmount] = useState('50');
  const [refMethod, setRefMethod] = useState<PaymentMethod>('GCash');
  const [refReason, setRefReason] = useState('');

  const handlePayment = async (e: FormEvent) => {
    e.preventDefault();
    const res = await addPayment({
      AppointmentID: apptId,
      PaymentDate: payDate,
      Amount: Number(payAmount),
      Method: payMethod,
    });
    if (res.ok) setPayAmount('');
  };

  const handleRefund = async (e: FormEvent) => {
    e.preventDefault();
    const res = await addRefund({
      PaymentID: paymentId,
      RefundDate: refDate,
      Amount: Number(refAmount),
      Method: refMethod,
      Reason: refReason,
    });
    if (res.ok) {
      setRefAmount('');
      setRefReason('');
    }
  };

  return (
    <div>
      <h2>Payments &amp; Refunds (BR11, BR12, BR21)</h2>
      <p className={styles.muted} style={{ marginBottom: 12 }}>
        Multiple/partial payments allowed up to appointment total (BR12). Refunds are linked to a
        parent payment and capped at its amount; free redos are not stored (BR21).
      </p>

      <div className={styles.row}>
        {/* Log Payment */}
        <div className={`${styles.col} ${styles.box}`}>
          <h3>+ Log Payment (BR11 / BR12)</h3>
          <form onSubmit={handlePayment}>
            <div className={styles.formGroup}>
              <label htmlFor="pay-appt">Appointment</label>
              <select
                id="pay-appt"
                className={styles.select}
                value={apptId}
                onChange={(e) => setApptId(Number(e.target.value))}
              >
                {appointments.map((a) => {
                  const cust = customers.find((c) => c.CustomerID === a.CustomerID);
                  const due = getAppointmentTotal(a.AppointmentID);
                  const paid = getAppointmentPaid(a.AppointmentID);
                  return (
                    <option key={a.AppointmentID} value={a.AppointmentID}>
                      #{a.AppointmentID} — {cust?.FullName} (Due ₱{due}, Paid ₱{paid})
                    </option>
                  );
                })}
              </select>
            </div>
            <div className={styles.row}>
              <div className={`${styles.col} ${styles.formGroup}`}>
                <label htmlFor="pay-date">PaymentDate</label>
                <input
                  id="pay-date"
                  type="date"
                  className={styles.input}
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  required
                />
              </div>
              <div className={`${styles.col} ${styles.formGroup}`}>
                <label htmlFor="pay-amount">Amount (₱)</label>
                <input
                  id="pay-amount"
                  type="number"
                  step="0.01"
                  className={styles.input}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  required
                />
              </div>
              <div className={`${styles.col} ${styles.formGroup}`}>
                <label htmlFor="pay-method">Method</label>
                <select
                  id="pay-method"
                  className={styles.select}
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                >
                  <option value="Cash">Cash</option>
                  <option value="GCash">GCash</option>
                </select>
              </div>
            </div>
            <button type="submit" className={styles.btnPrimary}>
              Record Payment
            </button>
          </form>
        </div>

        {/* Log Refund */}
        <div className={`${styles.col} ${styles.box}`}>
          <h3>− Log Refund (BR21)</h3>
          <form onSubmit={handleRefund}>
            <div className={styles.formGroup}>
              <label htmlFor="ref-pay">Parent Payment</label>
              <select
                id="ref-pay"
                className={styles.select}
                value={paymentId}
                onChange={(e) => setPaymentId(Number(e.target.value))}
              >
                {payments.map((p) => {
                  const refunded = getPaymentRefunded(p.PaymentID);
                  return (
                    <option key={p.PaymentID} value={p.PaymentID}>
                      Payment #{p.PaymentID} (Appt #{p.AppointmentID}) — ₱{p.Amount} {p.Method} (Refunded ₱{refunded})
                    </option>
                  );
                })}
              </select>
            </div>
            <div className={styles.row}>
              <div className={`${styles.col} ${styles.formGroup}`}>
                <label htmlFor="ref-date">RefundDate</label>
                <input
                  id="ref-date"
                  type="date"
                  className={styles.input}
                  value={refDate}
                  onChange={(e) => setRefDate(e.target.value)}
                  required
                />
              </div>
              <div className={`${styles.col} ${styles.formGroup}`}>
                <label htmlFor="ref-amount">Amount (₱)</label>
                <input
                  id="ref-amount"
                  type="number"
                  step="0.01"
                  className={styles.input}
                  value={refAmount}
                  onChange={(e) => setRefAmount(e.target.value)}
                  required
                />
              </div>
              <div className={`${styles.col} ${styles.formGroup}`}>
                <label htmlFor="ref-method">Method</label>
                <select
                  id="ref-method"
                  className={styles.select}
                  value={refMethod}
                  onChange={(e) => setRefMethod(e.target.value as PaymentMethod)}
                >
                  <option value="Cash">Cash</option>
                  <option value="GCash">GCash</option>
                </select>
              </div>
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="ref-reason">Reason (required, BR21)</label>
              <input
                id="ref-reason"
                className={styles.input}
                value={refReason}
                onChange={(e) => setRefReason(e.target.value)}
                placeholder="e.g. Goodwill adjustment"
              />
            </div>
            <button type="submit" className={styles.btnPrimary}>
              Record Refund
            </button>
          </form>
        </div>
      </div>

      {/* Tables */}
      <div className={styles.row}>
        <div className={`${styles.col} ${styles.box}`}>
          <h3>Payments Ledger ({payments.length})</h3>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Appt</th>
                <th>Date</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Refunded</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.PaymentID}>
                  <td>#{p.PaymentID}</td>
                  <td>#{p.AppointmentID}</td>
                  <td>{p.PaymentDate}</td>
                  <td>{p.Method}</td>
                  <td>₱{p.Amount}</td>
                  <td>₱{getPaymentRefunded(p.PaymentID)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={`${styles.col} ${styles.box}`}>
          <h3>Refunds Ledger ({refunds.length})</h3>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Payment</th>
                <th>Date</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {refunds.map((r) => (
                <tr key={r.RefundID}>
                  <td>#{r.RefundID}</td>
                  <td>#{r.PaymentID}</td>
                  <td>{r.RefundDate}</td>
                  <td>{r.Method}</td>
                  <td>₱{r.Amount}</td>
                  <td>{r.Reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
