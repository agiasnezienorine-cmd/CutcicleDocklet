import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle,
  DownloadSimple,
  MagnifyingGlass,
  Package,
  ArrowsClockwise,
  Sparkle,
  WarningCircle,
} from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { CHARACTER_ASSETS } from '../../assets/characterAssets';
import { ClientDoodleAvatar } from '../../components/ClientAvatars';
import {
  ModernDayBarChart,
  ModernTrendChart,
  RadialTickDial,
} from '../../components/StudioCharts';
import { StudioDatePicker } from '../../components/ui/StudioDatePicker';
import { StudioModal } from '../../components/ui/StudioModal';
import { useStore } from '../../context/StoreContext';
import styles from './ReportsPhase2.module.css';

export type ReportSection = 'overview' | 'revenue' | 'expenses';
type Period = 'All Time' | 'Monthly' | 'Weekly' | 'Daily' | 'Custom Range';
type ExpenseCategory = 'All' | 'Prep & Sanitation' | 'Gel & Cat-Eye' | 'Tips & Extensions' | 'Archive';

const DONUT_COLORS = ['#111111', '#8B5CF6', '#64748B', '#CBD5E1'];

function classifyExpenseCategory(supplyName: string, isActive: boolean): Exclude<ExpenseCategory, 'All'> {
  if (!isActive) return 'Archive';
  const n = supplyName.toLowerCase();
  if (n.includes('acetone') || n.includes('wipe') || n.includes('alcohol')) return 'Prep & Sanitation';
  if (n.includes('tip') || n.includes('nail') || n.includes('extension')) return 'Tips & Extensions';
  return 'Gel & Cat-Eye';
}

interface ReportsPhase2Props {
  initialSection?: ReportSection;
  onSectionChange?: (section: ReportSection) => void;
  onNavigate?: (tab: string) => void;
}

export function ReportsPhase2({
  initialSection = 'overview',
  onSectionChange,
  onNavigate,
}: ReportsPhase2Props) {
  const {
    appointments,
    appointmentServices,
    customers,
    services,
    payments,
    refunds,
    purchases,
    purchaseItems,
    supplies,
    suppliers,
    getAppointmentTotal,
    getAppointmentPaid,
    getPaymentRefunded,
    exportYearlyBackup,
    resetYearlyRecords,
  } = useStore();

  const [section, setSection] = useState<ReportSection>(initialSection);
  const [period, setPeriod] = useState<Period>('All Time');
  const [fromDate, setFromDate] = useState('2026-11-01');
  const [toDate, setToDate] = useState('2026-12-31');
  const [searchQuery, setSearchQuery] = useState('');
  const [expenseCategory, setExpenseCategory] = useState<ExpenseCategory>('All');
  const [backupVerified, setBackupVerified] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const [selectedRevenueId, setSelectedRevenueId] = useState<number | null>(null);
  const [selectedExpenseKey, setSelectedExpenseKey] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const changeSection = (next: ReportSection) => {
    setSection(next);
    onSectionChange?.(next);
  };

  const invalidCustomRange = period === 'Custom Range' && Boolean(fromDate && toDate && fromDate > toDate);

  const anchorDateStr = useMemo(() => {
    const allDates = [
      ...payments.map((p) => p.PaymentDate.slice(0, 10)),
      ...purchases.map((p) => p.PurchaseDate.slice(0, 10)),
    ].sort();
    return allDates[allDates.length - 1] ?? new Date().toISOString().slice(0, 10);
  }, [payments, purchases]);

  const inFilterRange = (dateStr: string) => {
    const d = dateStr.slice(0, 10);
    if (period === 'Custom Range') {
      if (invalidCustomRange) return false;
      if (fromDate && d < fromDate) return false;
      if (toDate && d > toDate) return false;
      return true;
    }
    if (period === 'All Time') return true;
    if (period === 'Daily') return d === anchorDateStr;
    if (period === 'Weekly') {
      const end = new Date(`${anchorDateStr}T12:00:00`);
      const start = new Date(end);
      start.setDate(end.getDate() - 6);
      return d >= start.toISOString().slice(0, 10) && d <= anchorDateStr;
    }
    return d.slice(0, 7) === anchorDateStr.slice(0, 7);
  };

  const report = useMemo(() => {
    const periodPayments = payments.filter((p) => inFilterRange(p.PaymentDate));
    const grossCollections = periodPayments.reduce((s, p) => s + p.Amount, 0);
    const totalRefunds = refunds
      .filter((r) => inFilterRange(r.RefundDate))
      .reduce((s, r) => s + r.Amount, 0);
    const netRevenue = grossCollections - totalRefunds;

    const pIds = new Set(purchases.filter((p) => inFilterRange(p.PurchaseDate)).map((p) => p.PurchaseID));
    const totalExpenses = purchaseItems
      .filter((pi) => pIds.has(pi.PurchaseID))
      .reduce((s, pi) => s + pi.Quantity * pi.UnitCost, 0);

    // Net Earnings = Net Revenue - Expenses; Net Profit Margin = (Net Earnings / Net Revenue) * 100
    const netEarnings = netRevenue - totalExpenses;
    const marginPct = netRevenue > 0 ? Math.round((netEarnings / netRevenue) * 100) : null;

    const validApptIds = new Set(
      appointments
        .filter((a) => a.Status !== 'Cancelled' && a.Status !== 'No-show' && inFilterRange(a.ApptDateTime))
        .map((a) => a.AppointmentID)
    );
    const svcCounts = new Map<string, number>();
    for (const item of appointmentServices) {
      if (!validApptIds.has(item.AppointmentID)) continue;
      const svc = services.find((s) => s.ServiceID === item.ServiceID);
      const name = svc?.ServiceName ?? `Service #${item.ServiceID}`;
      svcCounts.set(name, (svcCounts.get(name) ?? 0) + 1);
    }
    const bestSelling = [...svcCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const totalBookings = bestSelling.reduce((s, [, c]) => s + c, 0) || 1;

    const dayRevenue = new Map<string, number>();
    for (const p of periodPayments) {
      const dayName = new Date(`${p.PaymentDate.slice(0, 10)}T00:00:00`).toLocaleDateString('en-US', {
        weekday: 'short',
      });
      dayRevenue.set(dayName, (dayRevenue.get(dayName) ?? 0) + p.Amount);
    }
    const dayBars = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => ({
      label: d,
      value: dayRevenue.get(d) ?? 0,
    }));

    const anchor = new Date(`${anchorDateStr}T12:00:00`);
    const trendDates = Array.from({ length: 6 }, (_, i) => {
      const dt = new Date(anchor);
      dt.setDate(anchor.getDate() - (5 - i));
      return dt.toISOString().slice(0, 10);
    });
    const trendValues = trendDates.map((d) => {
      const daySales = payments.filter((p) => p.PaymentDate.slice(0, 10) === d).reduce((s, p) => s + p.Amount, 0);
      const dayRef = refunds.filter((r) => r.RefundDate.slice(0, 10) === d).reduce((s, r) => s + r.Amount, 0);
      const dayPIds = new Set(purchases.filter((p) => p.PurchaseDate.slice(0, 10) === d).map((p) => p.PurchaseID));
      const dayExp = purchaseItems
        .filter((pi) => dayPIds.has(pi.PurchaseID))
        .reduce((s, pi) => s + pi.Quantity * pi.UnitCost, 0);
      return daySales - dayRef - dayExp;
    });
    const trendLabels = trendDates.map((d) => d.slice(5));

    return {
      grossCollections,
      totalRefunds,
      netRevenue,
      totalExpenses,
      netEarnings,
      marginPct,
      bestSelling,
      totalBookings,
      dayBars,
      trendValues,
      trendLabels,
    };
  }, [period, fromDate, toDate, invalidCustomRange, anchorDateStr, appointments, appointmentServices, services, payments, refunds, purchases, purchaseItems]);

  const revenueRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...payments]
      .filter((p) => inFilterRange(p.PaymentDate))
      .sort((a, b) => b.PaymentDate.localeCompare(a.PaymentDate))
      .map((p) => {
        const appt = appointments.find((a) => a.AppointmentID === p.AppointmentID);
        const cust = customers.find((c) => c.CustomerID === appt?.CustomerID);
        const svcList = appointmentServices
          .filter((as) => as.AppointmentID === p.AppointmentID)
          .map((as) => services.find((s) => s.ServiceID === as.ServiceID)?.ServiceName)
          .filter(Boolean)
          .join(', ');
        const refunded = getPaymentRefunded(p.PaymentID);
        const retained = Math.max(0, p.Amount - refunded);
        const statusLabel =
          refunded <= 0 ? 'Paid' : retained === 0 ? 'Fully Refunded' : 'Partially Refunded';
        return {
          payment: p,
          appt,
          customer: cust,
          servicesText: svcList || 'Nail Service',
          refunded,
          retained,
          statusLabel,
        };
      })
      .filter((row) => {
        if (!q) return true;
        return (
          (row.customer?.FullName ?? '').toLowerCase().includes(q) ||
          row.servicesText.toLowerCase().includes(q) ||
          row.payment.Method.toLowerCase().includes(q)
        );
      });
  }, [payments, appointments, customers, appointmentServices, services, searchQuery, period, fromDate, toDate, invalidCustomRange, getPaymentRefunded]);

  const expenseRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return purchaseItems
      .map((pi) => {
        const purchase = purchases.find((p) => p.PurchaseID === pi.PurchaseID);
        const supply = supplies.find((s) => s.SupplyID === pi.SupplyID);
        const supplier = suppliers.find((s) => s.SupplierID === purchase?.SupplierID);
        const category = classifyExpenseCategory(supply?.SupplyName ?? '', supply?.IsActive ?? true);
        const date = purchase?.PurchaseDate ?? '';
        return {
          key: `${pi.PurchaseID}-${pi.SupplyID}`,
          item: pi,
          purchase,
          supply,
          supplier,
          category,
          date,
          lineTotal: pi.Quantity * pi.UnitCost,
        };
      })
      .filter((row) => inFilterRange(row.date))
      .filter((row) => expenseCategory === 'All' || row.category === expenseCategory)
      .filter((row) => {
        if (!q) return true;
        return (
          (row.supply?.SupplyName ?? '').toLowerCase().includes(q) ||
          (row.supply?.Brand ?? '').toLowerCase().includes(q) ||
          (row.supplier?.SupplierName ?? '').toLowerCase().includes(q) ||
          row.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [purchaseItems, purchases, supplies, suppliers, searchQuery, expenseCategory, period, fromDate, toDate, invalidCustomRange]);

  const selectedRevenueRow = revenueRecords.find((r) => r.payment.PaymentID === selectedRevenueId) ?? null;
  const selectedExpenseRow = expenseRecords.find((r) => r.key === selectedExpenseKey) ?? null;

  const maxCompare = Math.max(report.netRevenue, report.totalExpenses, 1);
  const donutRadius = 52;
  const donutCirc = 2 * Math.PI * donutRadius;
  const totalServiceCount = report.bestSelling.reduce((sum, [, count]) => sum + count, 0);
  let cumulativeOffset = 0;

  return (
    <div className={styles.wrap}>
      {/* Unified Top Controls: Section Tabs + Single Reporting Period Selector */}
      <div className={styles.topControls}>
        <div className={styles.segmentedPill} role="tablist" aria-label="Report sections">
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'revenue', label: 'Revenue' },
              { id: 'expenses', label: 'Expenses' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={section === tab.id}
              className={`${styles.segBtn} ${section === tab.id ? styles.segBtnActive : ''}`}
              onClick={() => changeSection(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className={`${styles.segmentedPill} ${styles.periodDesktopOnly}`} role="group" aria-label="Report period">
          {(['All Time', 'Monthly', 'Weekly', 'Daily', 'Custom Range'] as Period[]).map((p) => (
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

        <div className={styles.periodMobileSelectWrap}>
          <select
            className={styles.periodSelect}
            aria-label="Report period"
            value={period}
            onChange={(e) => setPeriod(e.target.value as Period)}
          >
            {(['All Time', 'Monthly', 'Weekly', 'Daily', 'Custom Range'] as Period[]).map((p) => (
              <option key={p} value={p}>
                Period: {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Custom Date Range (Shown ONLY when Custom Range is selected) */}
      {period === 'Custom Range' ? (
        <div className={styles.customRangeBar}>
          <div className={styles.customDateField}>
            <span>Start Date</span>
            <StudioDatePicker value={fromDate} onChange={setFromDate} ariaLabel="Start Date" />
          </div>
          <div className={styles.customDateField}>
            <span>End Date</span>
            <StudioDatePicker value={toDate} onChange={setToDate} ariaLabel="End Date" />
          </div>
          {invalidCustomRange ? (
            <span className={styles.rangeError} role="alert">
              Start Date must be on or before End Date.
            </span>
          ) : null}
        </div>
      ) : null}

      {/* SECTION 1: OVERVIEW */}
      {section === 'overview' ? (
        <>
          <section className={`${styles.netHeroCard} ${styles.span8}`}>
            <div className={styles.heroTop}>
              <div>
                <span className={styles.heroEyebrow}>Net Earnings ({period})</span>
                <div className={styles.heroValueDark}>
                  {report.netEarnings < 0
                    ? `−₱${Math.abs(report.netEarnings).toLocaleString()}`
                    : `₱${report.netEarnings.toLocaleString()}`}
                </div>
              </div>
              <div className={styles.metricPillsRow}>
                <span className={styles.revPill}>
                  <ArrowDownLeft size={13} weight="bold" aria-hidden="true" />
                  Gross ₱{report.grossCollections.toLocaleString()}
                </span>
                <span className={styles.refPill}>
                  Refunds ₱{report.totalRefunds.toLocaleString()}
                </span>
                <span className={styles.revPill}>
                  Net Rev ₱{report.netRevenue.toLocaleString()}
                </span>
                <span className={styles.expPill}>
                  <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
                  Expenses ₱{report.totalExpenses.toLocaleString()}
                </span>
              </div>
            </div>

            <ModernTrendChart values={report.trendValues} dark labels={report.trendLabels} />
          </section>

          <section className={`${styles.glassCard} ${styles.span4}`}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <h2 className={styles.cardTitle}>Net Profit Margin</h2>
              <Sparkle size={18} weight="duotone" color="#7C3AED" aria-hidden="true" />
            </div>
            {report.marginPct !== null ? (
              <RadialTickDial
                value={report.marginPct}
                max={100}
                label="Profit Margin"
                showPercent
              />
            ) : (
              <div style={{ padding: '18px 12px', textAlign: 'center', color: '#667085', fontSize: 13 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: '#111111' }}>
                  —
                </div>
                <div>Margin unavailable when net revenue is ₱0.</div>
              </div>
            )}

            <div className={styles.compareStack}>
              <div className={styles.compareRow}>
                <div className={styles.compareLabelRow}>
                  <span>Net Revenue (Gross − Refunds)</span>
                  <span>₱{report.netRevenue.toLocaleString()}</span>
                </div>
                <div className={styles.compareTrack}>
                  <div
                    className={styles.compareFillGreen}
                    style={{ width: `${Math.round((Math.max(0, report.netRevenue) / maxCompare) * 100)}%` }}
                  />
                </div>
              </div>
              <div className={styles.compareRow}>
                <div className={styles.compareLabelRow}>
                  <span>Inventory Restock Expenses</span>
                  <span>₱{report.totalExpenses.toLocaleString()}</span>
                </div>
                <div className={styles.compareTrack}>
                  <div
                    className={styles.compareFillRose}
                    style={{ width: `${Math.round((report.totalExpenses / maxCompare) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          <section className={`${styles.glassCard} ${styles.span6}`}>
            <h2 className={styles.cardTitle}>Busiest Studio Days</h2>
            <ModernDayBarChart data={report.dayBars} />
          </section>

          <section className={`${styles.glassCard} ${styles.span6}`}>
            <h2 className={styles.cardTitle}>Best-Selling Services</h2>
            <div className={styles.donutWrap}>
              <div className={styles.donutRingBox}>
                <svg viewBox="0 0 144 144" width={144} height={144} role="img" aria-label="Best-selling services breakdown">
                  <circle cx="72" cy="72" r={donutRadius} fill="none" stroke="#F1F5F9" strokeWidth="14" />
                  {report.bestSelling.map(([name, count], idx) => {
                    const segRatio = totalServiceCount > 0 ? count / totalServiceCount : 0;
                    const gapPx = report.bestSelling.length > 1 ? 6 : 0;
                    const segLen = Math.max(0, segRatio * donutCirc - gapPx);
                    const offset = -cumulativeOffset;
                    cumulativeOffset += segRatio * donutCirc;
                    const active = hoverIdx === idx;
                    return (
                      <circle
                        key={name}
                        cx="72"
                        cy="72"
                        r={donutRadius}
                        fill="none"
                        stroke={DONUT_COLORS[idx % DONUT_COLORS.length]}
                        strokeWidth={active ? 17 : 14}
                        strokeLinecap="round"
                        strokeDasharray={`${segLen} ${donutCirc - segLen}`}
                        strokeDashoffset={offset}
                        transform="rotate(-90 72 72)"
                        style={{ transition: 'stroke-width 180ms ease, stroke-dasharray 380ms ease', cursor: 'pointer' }}
                        onMouseEnter={() => setHoverIdx(idx)}
                        onMouseLeave={() => setHoverIdx(null)}
                        onClick={() => setHoverIdx((cur) => (cur === idx ? null : idx))}
                      />
                    );
                  })}
                </svg>
                <div className={styles.donutCenter}>
                  <strong className="tabular">{totalServiceCount}</strong>
                  <span>Sets</span>
                </div>
              </div>

              {report.bestSelling.length === 0 ? (
                <div style={{ fontSize: 12.5, color: '#667085' }}>No services recorded in this period.</div>
              ) : null}
              <div className={styles.legendList}>
                {report.bestSelling.map(([name, count], idx) => {
                  const pct = totalServiceCount > 0 ? Math.round((count / totalServiceCount) * 100) : 0;
                  const active = hoverIdx === idx;
                  return (
                    <div
                      key={name}
                      className={`${styles.legendRow} ${active ? styles.legendRowActive : ''}`}
                      onMouseEnter={() => setHoverIdx(idx)}
                      onMouseLeave={() => setHoverIdx(null)}
                      onClick={() => setHoverIdx((cur) => (cur === idx ? null : idx))}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                        <span
                          style={{
                            width: 9,
                            height: 9,
                            borderRadius: '50%',
                            backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length],
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ overflowWrap: 'anywhere' }}>{name}</span>
                      </span>
                      <strong className="tabular" style={{ whiteSpace: 'nowrap' }}>
                        {count} ({pct}%)
                      </strong>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </>
      ) : null}

      {/* SECTION 2: REVENUE BREAKDOWN */}
      {section === 'revenue' ? (
        <motion.section
          key="reports-revenue"
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={styles.listPanel}
          aria-label="Revenue Breakdown"
        >
          <div className={styles.heroTop}>
            <div>
              <h2 className={styles.cardTitle}>Revenue Breakdown</h2>
              <div className="tabular" style={{ fontSize: 12.5, color: '#52525b', marginTop: 2 }}>
                Gross Collections: <strong>₱{report.grossCollections.toLocaleString()}</strong> • Refunds:{' '}
                <span style={{ color: '#be123c', fontWeight: 600 }}>
                  −₱{report.totalRefunds.toLocaleString()}
                </span>{' '}
                • Net Retained:{' '}
                <strong style={{ color: '#15803d' }}>₱{report.netRevenue.toLocaleString()}</strong>
              </div>
            </div>
          </div>

          <div className={styles.filterToolbar}>
            <div className={styles.searchWrap}>
              <span className={styles.searchIcon}>
                <MagnifyingGlass size={15} />
              </span>
              <input
                type="search"
                className={styles.searchInput}
                placeholder="Search client, service, or method..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <span className="tabular" style={{ fontSize: 12, color: '#667085' }}>
              {revenueRecords.length} payment{revenueRecords.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className={styles.recordsList}>
            {revenueRecords.map((row) => {
              const statusCls =
                row.statusLabel === 'Paid'
                  ? styles.statusPaid
                  : row.statusLabel === 'Fully Refunded'
                    ? styles.statusFullRefund
                    : styles.statusPartialRefund;
              return (
                <button
                  key={row.payment.PaymentID}
                  type="button"
                  className={`${styles.recordCard} ${
                    selectedRevenueId === row.payment.PaymentID ? styles.recordCardSelected : ''
                  }`}
                  onClick={() => setSelectedRevenueId(row.payment.PaymentID)}
                >
                  <div className={styles.recordLeft}>
                    <span className={styles.recordAvatarRing}>
                      <ClientDoodleAvatar customerId={row.customer?.CustomerID ?? 1} size={26} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span className={styles.recordTitle}>
                          {row.customer?.FullName ?? `Appt #${row.payment.AppointmentID}`}
                        </span>
                        <span className={`${styles.statusPill} ${statusCls}`}>{row.statusLabel}</span>
                      </div>
                      <div className={styles.recordSub}>
                        {row.servicesText} • {row.payment.Method} • Orig ₱{row.payment.Amount.toLocaleString()}
                        {row.refunded > 0 ? ` • Refund −₱${row.refunded.toLocaleString()}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className={styles.recordRight}>
                    <div className={styles.recordAmountPos}>
                      Net ₱{row.retained.toLocaleString()}
                    </div>
                    <div className={styles.recordDate}>{row.payment.PaymentDate.slice(0, 10)}</div>
                  </div>
                </button>
              );
            })}

            {revenueRecords.length === 0 ? (
              <div className={styles.emptyState}>
                <img
                  src={CHARACTER_ASSETS.owner.src}
                  alt={CHARACTER_ASSETS.owner.alt}
                  style={{ width: 40, height: 40, objectFit: 'contain' }}
                />
                <strong>No payments in this range.</strong>
                <span>Try selecting All Time or adjusting your search.</span>
              </div>
            ) : null}
          </div>
        </motion.section>
      ) : null}

      {/* SECTION 3: EXPENSE HISTORY */}
      {section === 'expenses' ? (
        <motion.section
          key="reports-expenses"
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={styles.listPanel}
          aria-label="Expense History"
        >
          <div className={styles.heroTop}>
            <div>
              <h2 className={styles.cardTitle}>Expense History</h2>
              <div className="tabular" style={{ fontSize: 12.5, color: '#52525b', marginTop: 2 }}>
                Total Inventory Restock Expenses:{' '}
                <strong style={{ color: '#be123c' }}>₱{report.totalExpenses.toLocaleString()}</strong>
              </div>
            </div>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => onNavigate?.('supplies')}
            >
              Restock in Supplies
            </button>
          </div>

          <div className={styles.filterToolbar}>
            <div className={styles.searchWrap}>
              <span className={styles.searchIcon}>
                <MagnifyingGlass size={15} />
              </span>
              <input
                type="search"
                className={styles.searchInput}
                placeholder="Search supply, brand, or supplier..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className={styles.catChips}>
              {(['All', 'Prep & Sanitation', 'Gel & Cat-Eye', 'Tips & Extensions', 'Archive'] as ExpenseCategory[]).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`${styles.catChip} ${expenseCategory === cat ? styles.catChipActive : ''}`}
                    onClick={() => setExpenseCategory(cat)}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className={styles.recordsList}>
            {expenseRecords.map((row) => (
              <button
                key={row.key}
                type="button"
                className={`${styles.recordCard} ${
                  selectedExpenseKey === row.key ? styles.recordCardSelected : ''
                }`}
                onClick={() => setSelectedExpenseKey(row.key)}
              >
                <div className={styles.recordLeft}>
                  <span className={styles.recordAvatarRing}>
                    <Package size={18} weight="duotone" color="#7C3AED" aria-hidden="true" />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div className={styles.recordTitle}>
                      {row.supply?.SupplyName ?? `Supply #${row.item.SupplyID}`}
                    </div>
                    <div className={styles.recordSub}>
                      {row.category} • {row.supplier?.SupplierName ?? 'Supplier'} • {row.item.Quantity} × ₱
                      {row.item.UnitCost}
                    </div>
                  </div>
                </div>
                <div className={styles.recordRight}>
                  <div className={styles.recordAmountNeg}>−₱{row.lineTotal.toLocaleString()}</div>
                  <div className={styles.recordDate}>{row.date.slice(0, 10)}</div>
                </div>
              </button>
            ))}

            {expenseRecords.length === 0 ? (
              <div className={styles.emptyState}>
                <Package size={30} weight="duotone" color="#7C3AED" aria-hidden="true" />
                <strong>No restock expenses recorded in this range.</strong>
                <span>Inventory purchases logged in Supplies appear here automatically.</span>
              </div>
            ) : null}
          </div>
        </motion.section>
      ) : null}

      {/* Safe Action: Annual JSON Backup */}
      <section className={`${styles.footerBar} ${styles.span12}`} aria-label="Annual Backup">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src={CHARACTER_ASSETS.owner.src}
            alt={CHARACTER_ASSETS.owner.alt}
            style={{ width: 38, height: 38, objectFit: 'contain', flexShrink: 0 }}
          />
          <div>
            <strong style={{ fontSize: 14, color: '#0B101B' }}>Annual JSON Backup</strong>
            <div style={{ fontSize: 12.5, color: '#667085' }}>
              Download a full studio backup before performing any annual record reset.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {backupVerified ? (
            <span className={`${styles.statusPill} ${styles.statusPaid}`} style={{ gap: 4 }}>
              <CheckCircle size={12} weight="bold" aria-hidden="true" /> Backup Verified
            </span>
          ) : null}
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={() => {
              exportYearlyBackup();
              setBackupVerified(true);
            }}
          >
            <DownloadSimple size={15} weight="bold" /> Export JSON Archive
          </button>
        </div>
      </section>

      {/* Danger Zone: Reset Annual Records (Requires Verified Backup + Explicit Modal) */}
      <section className={`${styles.dangerZoneCard} ${styles.span12}`} aria-label="Danger Zone">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, maxWidth: 680 }}>
          <WarningCircle size={20} weight="duotone" color="#E5484D" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong style={{ fontSize: 13.5, color: '#991B1B' }}>Danger Zone — Reset Annual Records</strong>
            <div style={{ fontSize: 12, color: '#7F1D1D', marginTop: 2 }}>
              Clears transactional appointments, payments, refunds, purchases, and supply usages. Preserves clients, services, active supplies, and suppliers.{' '}
              {!backupVerified ? 'Export JSON Archive first to unlock reset.' : 'Backup verified.'}
            </div>
          </div>
        </div>

        <button
          type="button"
          className={styles.dangerBtn}
          disabled={!backupVerified}
          onClick={() => setResetModalOpen(true)}
        >
          <ArrowsClockwise size={15} weight="bold" /> Reset Annual Records
        </button>
      </section>

      {/* Confirm Annual Reset Modal */}
      <StudioModal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Confirm Annual Record Reset"
        subtitle="This action cannot be undone without your exported JSON backup."
        maxWidth={420}
        footer={
          <>
            <button type="button" className={styles.outlineBtn} onClick={() => setResetModalOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className={styles.dangerBtn}
              onClick={() => {
                resetYearlyRecords();
                setResetModalOpen(false);
              }}
            >
              Confirm Reset
            </button>
          </>
        }
      >
        <p style={{ fontSize: 13, color: '#52525B', margin: 0 }}>
          All transactional appointments, payments, refunds, purchases, and supply usage logs will be cleared. Clients, service rates, supplies, and suppliers remain intact.
        </p>
      </StudioModal>

      {/* Revenue Detail Modal */}
      <StudioModal
        open={Boolean(selectedRevenueRow)}
        onClose={() => setSelectedRevenueId(null)}
        title={selectedRevenueRow?.customer?.FullName ?? 'Payment Details'}
        subtitle={
          selectedRevenueRow
            ? `Payment #${selectedRevenueRow.payment.PaymentID} • ${selectedRevenueRow.payment.PaymentDate.slice(0, 10)}`
            : undefined
        }
        maxWidth={460}
      >
        {selectedRevenueRow ? (
          <div className={styles.detailGrid}>
            <div className={styles.detailCell}>
              <div className={styles.detailLabel}>Original Payment</div>
              <div className={styles.detailVal}>
                ₱{selectedRevenueRow.payment.Amount.toLocaleString()}
              </div>
            </div>
            <div className={styles.detailCell}>
              <div className={styles.detailLabel}>Refunded Amount</div>
              <div className={styles.detailVal} style={{ color: '#be123c' }}>
                {selectedRevenueRow.refunded > 0
                  ? `−₱${selectedRevenueRow.refunded.toLocaleString()}`
                  : '₱0'}
              </div>
            </div>
            <div className={styles.detailCell}>
              <div className={styles.detailLabel}>Net Retained Revenue</div>
              <div className={styles.detailVal} style={{ color: '#15803d' }}>
                ₱{selectedRevenueRow.retained.toLocaleString()}
              </div>
            </div>
            <div className={styles.detailCell}>
              <div className={styles.detailLabel}>Payment Method &amp; Status</div>
              <div className={styles.detailVal}>
                {selectedRevenueRow.payment.Method} • {selectedRevenueRow.statusLabel}
              </div>
            </div>
            <div className={styles.detailCell} style={{ gridColumn: '1 / -1' }}>
              <div className={styles.detailLabel}>Services Rendered</div>
              <div className={styles.detailVal}>{selectedRevenueRow.servicesText}</div>
            </div>
            {selectedRevenueRow.appt ? (
              <div className={styles.detailCell} style={{ gridColumn: '1 / -1' }}>
                <div className={styles.detailLabel}>Appointment Balance Summary</div>
                <div className={styles.detailVal}>
                  Paid ₱{getAppointmentPaid(selectedRevenueRow.appt.AppointmentID).toLocaleString()} / ₱
                  {getAppointmentTotal(selectedRevenueRow.appt.AppointmentID).toLocaleString()} (
                  {selectedRevenueRow.appt.Status})
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </StudioModal>

      {/* Expense Detail Modal */}
      <StudioModal
        open={Boolean(selectedExpenseRow)}
        onClose={() => setSelectedExpenseKey(null)}
        title={selectedExpenseRow?.supply?.SupplyName ?? 'Restock Expense'}
        subtitle={
          selectedExpenseRow
            ? `Purchase #${selectedExpenseRow.item.PurchaseID} • ${selectedExpenseRow.date.slice(0, 10)}`
            : undefined
        }
        maxWidth={460}
        footer={
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={() => {
              setSelectedExpenseKey(null);
              onNavigate?.('supplies');
            }}
          >
            Open Supplies Workstation
          </button>
        }
      >
        {selectedExpenseRow ? (
          <div className={styles.detailGrid}>
            <div className={styles.detailCell}>
              <div className={styles.detailLabel}>Total Expense</div>
              <div className={styles.detailVal} style={{ color: '#be123c' }}>
                −₱{selectedExpenseRow.lineTotal.toLocaleString()}
              </div>
            </div>
            <div className={styles.detailCell}>
              <div className={styles.detailLabel}>Category</div>
              <div className={styles.detailVal}>{selectedExpenseRow.category}</div>
            </div>
            <div className={styles.detailCell}>
              <div className={styles.detailLabel}>Quantity × Unit Cost</div>
              <div className={styles.detailVal}>
                {selectedExpenseRow.item.Quantity} × ₱{selectedExpenseRow.item.UnitCost.toLocaleString()}
              </div>
            </div>
            <div className={styles.detailCell}>
              <div className={styles.detailLabel}>Supplier</div>
              <div className={styles.detailVal}>
                {selectedExpenseRow.supplier?.SupplierName ?? 'Studio Supplier'} (
                {selectedExpenseRow.supplier?.Platform ?? 'Direct'})
              </div>
            </div>
          </div>
        ) : null}
      </StudioModal>
    </div>
  );
}
