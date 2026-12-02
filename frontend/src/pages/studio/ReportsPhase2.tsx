import { useMemo, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import {
  EarningsTrendLine,
  RadialTickDial,
  StudioRevenueBars,
} from '../../components/StudioCharts';
import { useStore } from '../../context/StoreContext';
import styles from './ReportsPhase2.module.css';

type Period = 'Daily' | 'Weekly' | 'Monthly';

const DONUT_COLORS = ['#0B101B', '#F97316', '#10B981', '#6366F1'];

export function ReportsPhase2() {
  const {
    appointments,
    appointmentServices,
    services,
    payments,
    refunds,
    purchases,
    purchaseItems,
    exportYearlyBackup,
    resetYearlyRecords,
  } = useStore();

  const [period, setPeriod] = useState<Period>('Monthly');
  const [confirmReset, setConfirmReset] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const report = useMemo(() => {
    const todayStr = '2026-12-02';
    const inPeriod = (dateStr: string) => {
      const d = dateStr.slice(0, 10);
      if (period === 'Daily') return d === todayStr;
      if (period === 'Weekly') return d >= '2026-11-26' && d <= '2026-12-03';
      return true;
    };

    const periodPayments = payments.filter((p) => inPeriod(p.PaymentDate));
    const totalSales = periodPayments.reduce((s, p) => s + p.Amount, 0);
    const totalRefunds = refunds
      .filter((r) => inPeriod(r.RefundDate))
      .reduce((s, r) => s + r.Amount, 0);
    const pIds = new Set(purchases.filter((p) => inPeriod(p.PurchaseDate)).map((p) => p.PurchaseID));
    const totalExpenses = purchaseItems
      .filter((pi) => pIds.has(pi.PurchaseID))
      .reduce((s, pi) => s + pi.Quantity * pi.UnitCost, 0);
    const netEarnings = totalSales - totalRefunds - totalExpenses;
    const marginPct =
      totalSales > 0 ? Math.max(0, Math.min(100, Math.round((netEarnings / totalSales) * 100))) : 0;

    const svcCounts = new Map<string, number>();
    for (const item of appointmentServices) {
      const svc = services.find((s) => s.ServiceID === item.ServiceID);
      const name = svc?.ServiceName ?? `Service #${item.ServiceID}`;
      svcCounts.set(name, (svcCounts.get(name) ?? 0) + 1);
    }
    const bestSelling = [...svcCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const totalBookings = bestSelling.reduce((s, [, c]) => s + c, 0) || 1;

    const dayCounts = new Map<string, number>();
    for (const a of appointments) {
      if (a.Status === 'Cancelled' || a.Status === 'No-show') continue;
      const dayName = new Date(a.ApptDateTime).toLocaleDateString('en-US', { weekday: 'short' });
      dayCounts.set(dayName, (dayCounts.get(dayName) ?? 0) + 1);
    }
    const dayBars = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => ({
      label: d,
      value: (dayCounts.get(d) ?? 0) * 350 || (d === 'Wed' ? totalSales : 250),
    }));

    return {
      totalSales,
      totalRefunds,
      totalExpenses,
      netEarnings,
      marginPct,
      bestSelling,
      totalBookings,
      dayBars,
    };
  }, [period, appointments, appointmentServices, services, payments, refunds, purchases, purchaseItems]);

  const trendValues = [350, 500, 480, 720, 650, Math.max(400, report.netEarnings)];
  const donutCirc = 2 * Math.PI * 36;
  let cumulativeOffset = 0;

  return (
    <div className={styles.wrap}>
      {/* 1. Hero Animated Area Trend Chart (Net Earnings — BR18) */}
      <section className={styles.glassCard}>
        <div className={styles.heroTop}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase' }}>
              Net Earnings ({period} • BR18)
            </span>
            <div className={styles.heroValue}>₱{report.netEarnings.toLocaleString()}</div>
          </div>

          <div className={styles.segmentedPill} role="group" aria-label="Report period">
            {(['Daily', 'Weekly', 'Monthly'] as Period[]).map((p) => (
              <button
                key={p}
                type="button"
                className={`${styles.segBtn} ${period === p ? styles.segBtnActive : ''}`}
                onClick={() => setPeriod(p)}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.tooltipBar}>
          <span>Sales: ₱{report.totalSales.toLocaleString()}</span>
          <span>Refunds: ₱{report.totalRefunds.toLocaleString()}</span>
          <span>Expenses: ₱{report.totalExpenses.toLocaleString()}</span>
        </div>

        <EarningsTrendLine values={trendValues} />
      </section>

      {/* 3-Column Animated Charts Row */}
      <div className={styles.chartsRow}>
        {/* 2. 56-Tick Animated Radial Dial */}
        <section className={styles.glassCard}>
          <h2 className={styles.cardTitle}>Profit Margin</h2>
          <RadialTickDial value={report.marginPct} max={100} label="% Margin" />
        </section>

        {/* 3. Animated Multi-Bar Busiest Studio Days */}
        <section className={styles.glassCard}>
          <h2 className={styles.cardTitle}>Busiest Studio Days</h2>
          <StudioRevenueBars data={report.dayBars} />
        </section>

        {/* 4. Animated Donut Ring Breakdown */}
        <section className={styles.glassCard}>
          <h2 className={styles.cardTitle}>Best-Selling Services</h2>
          <div className={styles.donutWrap}>
            <svg viewBox="0 0 96 96" width={96} height={96}>
              <circle cx="48" cy="48" r="36" fill="none" stroke="#E5E7EB" strokeWidth="12" />
              {report.bestSelling.map(([name, count], idx) => {
                const segLen = (count / report.totalBookings) * donutCirc;
                const offset = -cumulativeOffset;
                cumulativeOffset += segLen;
                const active = hoverIdx === idx;
                return (
                  <circle
                    key={name}
                    cx="48"
                    cy="48"
                    r="36"
                    fill="none"
                    stroke={DONUT_COLORS[idx % DONUT_COLORS.length]}
                    strokeWidth={active ? 15 : 12}
                    strokeDasharray={`${segLen} ${donutCirc - segLen}`}
                    strokeDashoffset={offset}
                    transform="rotate(-90 48 48)"
                    style={{ transition: 'stroke-width 180ms ease', cursor: 'pointer' }}
                    onMouseEnter={() => setHoverIdx(idx)}
                    onMouseLeave={() => setHoverIdx(null)}
                  />
                );
              })}
            </svg>

            <div className={styles.legendList}>
              {report.bestSelling.map(([name, count], idx) => (
                <div
                  key={name}
                  className={styles.legendRow}
                  onMouseEnter={() => setHoverIdx(idx)}
                  onMouseLeave={() => setHoverIdx(null)}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length],
                      }}
                    />
                    {name}
                  </span>
                  <strong>{count}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Footer Utility Bar (BR20) */}
      <footer className={styles.footerBar}>
        <div>
          <strong style={{ fontSize: 14, color: '#0B101B' }}>Yearly Backup &amp; Reset (BR20)</strong>
          <div style={{ fontSize: 12.5, color: '#667085' }}>
            Export JSON archive or reset annual transactional records.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className={styles.primaryBtn} onClick={exportYearlyBackup}>
            <Download size={15} /> Export JSON Archive
          </button>

          {!confirmReset ? (
            <button
              type="button"
              className={styles.outlineBtn}
              onClick={() => setConfirmReset(true)}
            >
              <RefreshCw size={15} /> Reset Annual Records
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button
                type="button"
                className={styles.primaryBtn}
                style={{ background: '#E5484D' }}
                onClick={() => {
                  resetYearlyRecords();
                  setConfirmReset(false);
                }}
              >
                Confirm Reset
              </button>
              <button
                type="button"
                className={styles.outlineBtn}
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
