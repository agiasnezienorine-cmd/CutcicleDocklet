import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { RadialTickDial, StudioRevenueBars } from '../../components/StudioCharts';
import { useStore } from '../../context/StoreContext';
import styles from './HomePhase2.module.css';

type RevPeriod = 'Weekly' | 'Monthly';

export function HomePhase2({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const {
    appointments,
    appointmentServices,
    customers,
    services,
    supplies,
    payments,
    refunds,
    purchaseItems,
    lowStockSupplies,
    updateAppointmentStatus,
  } = useStore();

  const [revPeriod, setRevPeriod] = useState<RevPeriod>('Weekly');

  const metrics = useMemo(() => {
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
    const cashPct = totalSales > 0 ? Math.round((cashSales / totalSales) * 100) : 50;
    const activeCount = supplies.filter((s) => s.IsActive).length;
    const readinessPct =
      activeCount > 0
        ? Math.max(0, Math.round(((activeCount - lowStockSupplies.length) / activeCount) * 100))
        : 100;

    return {
      totalSales,
      cashSales,
      gcashSales,
      cashPct,
      netEarnings,
      readinessPct,
    };
  }, [payments, refunds, purchaseItems, supplies, lowStockSupplies]);

  const barData = useMemo(() => {
    if (revPeriod === 'Weekly') {
      return [
        { label: 'Mon', value: 350 },
        { label: 'Tue', value: 500 },
        { label: 'Wed', value: Math.max(700, metrics.totalSales) },
        { label: 'Thu', value: 650 },
        { label: 'Fri', value: 450 },
        { label: 'Sat', value: 850 },
        { label: 'Sun', value: 400 },
      ];
    }
    return [
      { label: 'Jul', value: 1800 },
      { label: 'Aug', value: 2400 },
      { label: 'Sep', value: 2100 },
      { label: 'Oct', value: 2950 },
      { label: 'Nov', value: 3400 },
      { label: 'Dec', value: Math.max(2200, metrics.totalSales) },
    ];
  }, [revPeriod, metrics.totalSales]);

  const upcomingList = useMemo(
    () =>
      [...appointments]
        .filter((a) => a.Status === 'Booked')
        .sort((a, b) => a.ApptDateTime.localeCompare(b.ApptDateTime))
        .slice(0, 4),
    [appointments]
  );

  return (
    <div className={styles.homeGrid}>
      {/* Column 1: Net Earnings + Studio Revenue Bars */}
      <div className={styles.colStack}>
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>Net Earnings (BR18)</h2>
            <button
              type="button"
              className={styles.coralCta}
              onClick={() => onNavigate('bookings')}
            >
              <Plus size={14} /> New Booking
            </button>
          </div>
          <div className={styles.heroAmount}>₱{metrics.netEarnings.toLocaleString()}</div>
          <div style={{ fontSize: 12.5, color: '#6B7280' }}>
            Sales − Refunds − Shopee Expenses
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>Studio Revenue</h2>
            <div className={styles.pillToggle}>
              {(['Weekly', 'Monthly'] as RevPeriod[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`${styles.pillBtn} ${revPeriod === p ? styles.pillBtnActive : ''}`}
                  onClick={() => setRevPeriod(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <StudioRevenueBars data={barData} />
        </section>
      </div>

      {/* Column 2: 56-Tick Radial Dial + Cash vs GCash Split */}
      <div className={styles.colStack}>
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>Stock Readiness (BR14)</h2>
            <button
              type="button"
              style={{ border: 0, background: 'transparent', cursor: 'pointer', color: '#141518' }}
              onClick={() => onNavigate('supplies')}
              aria-label="Open Supplies"
            >
              <ArrowUpRight size={16} />
            </button>
          </div>

          <RadialTickDial value={metrics.readinessPct} max={100} label="% Stocked" />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {lowStockSupplies.slice(0, 3).map((s) => (
              <div
                key={s.SupplyID}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 12.5,
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span className={styles.coralDot} />
                  {s.SupplyName}
                </span>
                <strong className="tabular" style={{ color: '#E63935' }}>
                  {s.Quantity} left
                </strong>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>Cash vs. GCash</h2>
            <button
              type="button"
              style={{ border: 0, background: 'transparent', cursor: 'pointer', color: '#141518' }}
              onClick={() => onNavigate('payments')}
              aria-label="Open Payments"
            >
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="tabular" style={{ fontSize: 13, fontWeight: 600, color: '#141518' }}>
            Cash {metrics.cashPct}% (₱{metrics.cashSales.toLocaleString()}) • GCash{' '}
            {100 - metrics.cashPct}% (₱{metrics.gcashSales.toLocaleString()})
          </div>

          <div className={styles.splitBar}>
            <div className={styles.splitCash} style={{ width: `${metrics.cashPct}%` }} />
            <div className={styles.splitGcash} style={{ width: `${100 - metrics.cashPct}%` }} />
          </div>
        </section>
      </div>

      {/* Column 3: Dark Obsidian #141518 Upcoming Visits Anchor Card */}
      <section className={`${styles.card} ${styles.darkCard}`}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle} style={{ color: '#FFFFFF' }}>
            Upcoming Visits
          </h2>
          <span style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.65)' }}>30m prep (BR8)</span>
        </div>

        <div>
          {upcomingList.map((appt) => {
            const cust = customers.find((c) => c.CustomerID === appt.CustomerID);
            const svcNames = appointmentServices
              .filter((as) => as.AppointmentID === appt.AppointmentID)
              .map((as) => services.find((s) => s.ServiceID === as.ServiceID)?.ServiceName)
              .filter(Boolean)
              .join(', ');
            return (
              <div key={appt.AppointmentID} className={styles.darkVisitRow}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#FFFFFF' }}>
                    {cust?.FullName ?? 'Client'}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.65)' }}>
                    {svcNames || 'Nail Set'} • {appt.ApptDateTime.slice(11, 16)}–
                    {appt.ApptEndTime.slice(11, 16)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => updateAppointmentStatus(appt.AppointmentID, 'Completed')}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    border: 0,
                    backgroundColor: '#FFFFFF',
                    color: '#141518',
                    display: 'grid',
                    placeItems: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                  aria-label={`Mark ${cust?.FullName ?? 'visit'} completed`}
                  title="Mark Completed"
                >
                  <Check size={14} strokeWidth={2.2} />
                </button>
              </div>
            );
          })}
          {upcomingList.length === 0 ? (
            <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.65)', padding: '12px 0' }}>
              No upcoming booked visits.
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
