import { useMemo, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import styles from './wireframe.module.css';

type Period = 'Daily' | 'Weekly' | 'Monthly';

export function HomeWireframe({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const {
    appointments,
    customers,
    payments,
    refunds,
    purchases,
    purchaseItems,
    lowStockSupplies,
    getAppointmentTotal,
  } = useStore();

  const [period, setPeriod] = useState<Period>('Monthly');

  const kpis = useMemo(() => {
    const todayStr = '2026-12-02';
    const inPeriod = (dateStr: string) => {
      const d = dateStr.slice(0, 10);
      if (period === 'Daily') return d === todayStr;
      if (period === 'Weekly') return d >= '2026-11-26' && d <= '2026-12-03';
      return d.startsWith('2026-11') || d.startsWith('2026-12');
    };

    const periodPayments = payments.filter((p) => inPeriod(p.PaymentDate));
    const totalSales = periodPayments.reduce((s, p) => s + p.Amount, 0);
    const cashSales = periodPayments
      .filter((p) => p.Method === 'Cash')
      .reduce((s, p) => s + p.Amount, 0);
    const gcashSales = periodPayments
      .filter((p) => p.Method === 'GCash')
      .reduce((s, p) => s + p.Amount, 0);

    const totalRefunds = refunds
      .filter((r) => inPeriod(r.RefundDate))
      .reduce((s, r) => s + r.Amount, 0);

    const periodPurchaseIds = new Set(
      purchases.filter((p) => inPeriod(p.PurchaseDate)).map((p) => p.PurchaseID)
    );
    const totalExpenses = purchaseItems
      .filter((pi) => periodPurchaseIds.has(pi.PurchaseID))
      .reduce((s, pi) => s + pi.Quantity * pi.UnitCost, 0);

    const netEarnings = totalSales - totalRefunds - totalExpenses;
    return { totalSales, cashSales, gcashSales, totalRefunds, totalExpenses, netEarnings };
  }, [period, payments, refunds, purchases, purchaseItems]);

  const todaysAppointments = appointments.filter((a) =>
    a.ApptDateTime.startsWith('2026-12-02')
  );

  return (
    <div>
      <div className={styles.row} style={{ justifyContent: 'space-between', marginBottom: 12 }}>
        <div>
          <h2>Home Dashboard (BR18)</h2>
          <p className={styles.muted}>
            Welcome, Ms. Carlyn Faith Catane — cLaws &amp; Order Nail Studio
          </p>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {(['Daily', 'Weekly', 'Monthly'] as Period[]).map((p) => (
            <button
              key={p}
              type="button"
              className={period === p ? styles.btnPrimary : styles.btn}
              onClick={() => setPeriod(p)}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.grid}>
        <div className={styles.box}>
          <div className={styles.muted}>{period} Sales</div>
          <strong>₱{kpis.totalSales.toLocaleString()}</strong>
          <div className={styles.muted}>
            Cash: ₱{kpis.cashSales} | GCash: ₱{kpis.gcashSales}
          </div>
        </div>
        <div className={styles.box}>
          <div className={styles.muted}>{period} Refunds (BR21)</div>
          <strong>₱{kpis.totalRefunds.toLocaleString()}</strong>
        </div>
        <div className={styles.box}>
          <div className={styles.muted}>{period} Expenses (BR17)</div>
          <strong>₱{kpis.totalExpenses.toLocaleString()}</strong>
        </div>
        <div className={styles.box}>
          <div className={styles.muted}>Net Earnings (Sales − Refunds − Exp)</div>
          <strong>₱{kpis.netEarnings.toLocaleString()}</strong>
        </div>
      </div>

      <div className={styles.row}>
        <div className={`${styles.col} ${styles.box}`}>
          <div className={styles.row} style={{ justifyContent: 'space-between' }}>
            <h3>Today&apos;s Appointments (2026-12-02)</h3>
            <button type="button" className={styles.btn} onClick={() => onNavigate('bookings')}>
              Open Bookings →
            </button>
          </div>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Time (30m Prep)</th>
                <th>Client</th>
                <th>Source / Design (BR9)</th>
                <th>Status</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {todaysAppointments.map((a) => {
                const cust = customers.find((c) => c.CustomerID === a.CustomerID);
                return (
                  <tr key={a.AppointmentID}>
                    <td>
                      {a.ApptDateTime.slice(11)} – {a.ApptEndTime.slice(11)}
                    </td>
                    <td>{cust?.FullName}</td>
                    <td>
                      {a.BookingSource} •{' '}
                      {a.DesignReceived ? (
                        <span className={styles.badge}>Design Received</span>
                      ) : (
                        <span className={styles.badge}>Design Not Received (BR9)</span>
                      )}
                    </td>
                    <td>{a.Status}</td>
                    <td>₱{getAppointmentTotal(a.AppointmentID)}</td>
                  </tr>
                );
              })}
              {todaysAppointments.length === 0 ? (
                <tr>
                  <td colSpan={5}>No appointments scheduled for today.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className={`${styles.col} ${styles.box}`}>
          <div className={styles.row} style={{ justifyContent: 'space-between' }}>
            <h3>Low-Supply Alerts (BR14)</h3>
            <button type="button" className={styles.btn} onClick={() => onNavigate('supplies')}>
              Manage Supplies →
            </button>
          </div>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Supply</th>
                <th>Brand</th>
                <th>Qty</th>
                <th>Reorder</th>
              </tr>
            </thead>
            <tbody>
              {lowStockSupplies.map((s) => (
                <tr key={s.SupplyID}>
                  <td>{s.SupplyName}</td>
                  <td>{s.Brand}</td>
                  <td>{s.Quantity}</td>
                  <td>{s.ReorderLevel}</td>
                </tr>
              ))}
              {lowStockSupplies.length === 0 ? (
                <tr>
                  <td colSpan={4}>All active supplies are above reorder level.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
