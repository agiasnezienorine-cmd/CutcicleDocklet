import { useMemo, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import styles from './wireframe.module.css';

export function ReportsWireframe() {
  const {
    appointments,
    appointmentServices,
    services,
    payments,
    refunds,
    purchaseItems,
    lowStockSupplies,
    exportYearlyBackup,
    resetYearlyRecords,
  } = useStore();

  const [confirmReset, setConfirmReset] = useState(false);

  const report = useMemo(() => {
    const totalSales = payments.reduce((s, p) => s + p.Amount, 0);
    const cashSales = payments
      .filter((p) => p.Method === 'Cash')
      .reduce((s, p) => s + p.Amount, 0);
    const gcashSales = payments
      .filter((p) => p.Method === 'GCash')
      .reduce((s, p) => s + p.Amount, 0);
    const totalRefunds = refunds.reduce((s, r) => s + r.Amount, 0);
    const totalExpenses = purchaseItems.reduce((s, pi) => s + pi.Quantity * pi.UnitCost, 0);
    const netEarnings = totalSales - totalRefunds - totalExpenses;

    // Best-selling services
    const serviceCounts = new Map<string, number>();
    for (const item of appointmentServices) {
      const svc = services.find((s) => s.ServiceID === item.ServiceID);
      const name = svc?.ServiceName ?? `Service #${item.ServiceID}`;
      serviceCounts.set(name, (serviceCounts.get(name) ?? 0) + 1);
    }
    const bestSelling = [...serviceCounts.entries()].sort((a, b) => b[1] - a[1]);

    // Busiest days
    const dayCounts = new Map<string, number>();
    for (const a of appointments) {
      if (a.Status === 'Cancelled' || a.Status === 'No-show') continue;
      const dayName = new Date(a.ApptDateTime).toLocaleDateString('en-US', { weekday: 'long' });
      dayCounts.set(dayName, (dayCounts.get(dayName) ?? 0) + 1);
    }
    const busiestDays = [...dayCounts.entries()].sort((a, b) => b[1] - a[1]);

    const uniqueClients = new Set(appointments.map((a) => a.CustomerID)).size;

    return {
      totalSales,
      cashSales,
      gcashSales,
      totalRefunds,
      totalExpenses,
      netEarnings,
      bestSelling,
      busiestDays,
      uniqueClients,
    };
  }, [appointments, appointmentServices, services, payments, refunds, purchaseItems]);

  return (
    <div>
      <h2>Reports &amp; Yearly Backup (BR18, BR20)</h2>
      <p className={styles.muted} style={{ marginBottom: 12 }}>
        Earnings = Sales − Refunds − Expenses. Yearly reset clears transactional records while
        preserving Customers, Services, Suppliers, and Supplies (BR20).
      </p>

      <div className={styles.grid}>
        <div className={styles.box}>
          <div className={styles.muted}>Total Sales</div>
          <strong>₱{report.totalSales.toLocaleString()}</strong>
          <div className={styles.muted}>
            Cash: ₱{report.cashSales} | GCash: ₱{report.gcashSales}
          </div>
        </div>
        <div className={styles.box}>
          <div className={styles.muted}>Total Refunds</div>
          <strong>₱{report.totalRefunds.toLocaleString()}</strong>
        </div>
        <div className={styles.box}>
          <div className={styles.muted}>Total Expenses (Shopee Purchases)</div>
          <strong>₱{report.totalExpenses.toLocaleString()}</strong>
        </div>
        <div className={styles.box}>
          <div className={styles.muted}>Net Earnings</div>
          <strong>₱{report.netEarnings.toLocaleString()}</strong>
          <div className={styles.muted}>Unique Clients Served: {report.uniqueClients}</div>
        </div>
      </div>

      <div className={styles.row}>
        <div className={`${styles.col} ${styles.box}`}>
          <h3>Best-Selling Services (BR18)</h3>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Service</th>
                <th>Bookings Count</th>
              </tr>
            </thead>
            <tbody>
              {report.bestSelling.map(([name, count]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{count}</td>
                </tr>
              ))}
              {report.bestSelling.length === 0 ? (
                <tr>
                  <td colSpan={2}>No service bookings yet.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className={`${styles.col} ${styles.box}`}>
          <h3>Busiest Days &amp; Low Supplies</h3>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Day</th>
                <th>Active Appointments</th>
              </tr>
            </thead>
            <tbody>
              {report.busiestDays.map(([day, count]) => (
                <tr key={day}>
                  <td>{day}</td>
                  <td>{count}</td>
                </tr>
              ))}
              {report.busiestDays.length === 0 ? (
                <tr>
                  <td colSpan={2}>No active appointments.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
          <p className={styles.muted} style={{ marginTop: 8 }}>
            Active Low-Stock Supplies: {lowStockSupplies.length}
          </p>
        </div>
      </div>

      {/* BR20 Yearly Backup & Reset */}
      <div className={styles.box}>
        <h3>Annual Backup &amp; Refresh (BR20)</h3>
        <p className={styles.muted} style={{ marginBottom: 10 }}>
          Export a JSON backup of all tables before resetting yearly transactional records
          (Appointments, Payments, Refunds, Purchases, Supply Usage).
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className={styles.btnPrimary} onClick={exportYearlyBackup}>
            Export Yearly Backup (.json)
          </button>

          {!confirmReset ? (
            <button
              type="button"
              className={styles.btn}
              onClick={() => setConfirmReset(true)}
            >
              Reset Yearly Records (BR20)
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <span>Confirm clear transactional records?</span>
              <button
                type="button"
                className={styles.btnPrimary}
                onClick={() => {
                  resetYearlyRecords();
                  setConfirmReset(false);
                }}
              >
                Yes, Reset Now
              </button>
              <button
                type="button"
                className={styles.btn}
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
