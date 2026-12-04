import { useEffect, useMemo, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { CHARACTER_ASSETS } from '../../assets/characterAssets';
import { ClientDoodleAvatar } from '../../components/ClientAvatars';
import { useStore } from '../../context/StoreContext';
import type { RevenuePoint } from '../../services/api/flaskAdapter';
import styles from './HomePhase2.module.css';

type RevPeriod = 'Weekly' | 'Monthly';

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning, Carlyn';
  if (hr < 17) return 'Good afternoon, Carlyn';
  return 'Good evening, Carlyn';
}

function formatCommaFirstName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length < 2) return fullName;
  const last = parts[parts.length - 1];
  const rest = parts.slice(0, -1).join(' ');
  return `${last}, ${rest}`;
}

export function HomePhase2({
  onNavigate,
}: {
  onNavigate: (tab: string, section?: 'overview' | 'revenue' | 'expenses') => void;
}) {
  const {
    useMockMode,
    appointments,
    appointmentServices,
    customers,
    services,
    payments,
    refunds,
    purchaseItems,
    lowStockSupplies,
    getAppointmentTotal,
    getAppointmentPaid,
    fetchDashboardRevenue,
  } = useStore();

  const [revPeriod, setRevPeriod] = useState<RevPeriod>('Weekly');
  const [apiBars, setApiBars] = useState<RevenuePoint[] | null>(null);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const [selectedActivityIdx, setSelectedActivityIdx] = useState<number>(0);

  useEffect(() => {
    if (useMockMode) {
      setApiBars(null);
      return;
    }
    let active = true;
    fetchDashboardRevenue(revPeriod === 'Weekly' ? 'week' : 'month')
      .then((pts) => {
        if (active) setApiBars(pts);
      })
      .catch(() => {
        if (active) setApiBars(null);
      });
    return () => {
      active = false;
    };
  }, [useMockMode, revPeriod, fetchDashboardRevenue, payments.length]);

  const metrics = useMemo(() => {
    const totalSales = payments.reduce((s, p) => s + p.Amount, 0);
    const totalRefunds = refunds.reduce((s, r) => s + r.Amount, 0);
    const totalExpenses = purchaseItems.reduce((s, pi) => s + pi.Quantity * pi.UnitCost, 0);
    const netEarnings = totalSales - totalRefunds - totalExpenses;

    const bookedAppts = [...appointments]
      .filter((a) => a.Status === 'Booked')
      .sort((a, b) => a.ApptDateTime.localeCompare(b.ApptDateTime));

    const pendingDesigns = bookedAppts.filter((a) => !a.DesignReceived).length;

    const outstandingBalance = appointments
      .filter((a) => a.Status !== 'Cancelled' && a.Status !== 'No-show')
      .reduce((sum, a) => {
        const rem = Math.max(0, getAppointmentTotal(a.AppointmentID) - getAppointmentPaid(a.AppointmentID));
        return sum + rem;
      }, 0);

    return {
      totalSales,
      totalRefunds,
      totalExpenses,
      netEarnings,
      bookedAppts,
      bookedCount: bookedAppts.length,
      pendingDesigns,
      outstandingBalance,
    };
  }, [appointments, payments, refunds, purchaseItems, getAppointmentTotal, getAppointmentPaid]);

  const barData = useMemo(() => {
    if (!useMockMode && apiBars && apiBars.length > 0) {
      return apiBars.slice(0, 5);
    }
    if (revPeriod === 'Weekly') {
      const dayLabels = ['Mon', 'Tue', 'Wed', 'Thurs', 'Fri'];
      const totals = [0, 0, 0, 0, 0];
      for (const p of payments) {
        const d = new Date(`${p.PaymentDate.slice(0, 10)}T00:00:00`);
        const dow = d.getDay(); // 1=Mon .. 5=Fri
        if (dow >= 1 && dow <= 5) {
          totals[dow - 1] += p.Amount;
        }
      }
      return dayLabels.map((label, idx) => ({ label, value: totals[idx] }));
    }
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const refDate = payments.length > 0
      ? new Date(`${[...payments].sort((a, b) => b.PaymentDate.localeCompare(a.PaymentDate))[0].PaymentDate.slice(0, 10)}T00:00:00`)
      : new Date();
    const slots: Array<{ key: string; label: string; value: number }> = [];
    for (let offset = 4; offset >= 0; offset -= 1) {
      const d = new Date(refDate.getFullYear(), refDate.getMonth() - offset, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      slots.push({ key, label: monthNames[d.getMonth()], value: 0 });
    }
    for (const p of payments) {
      const key = p.PaymentDate.slice(0, 7);
      const slot = slots.find((s) => s.key === key);
      if (slot) slot.value += p.Amount;
    }
    return slots.map(({ label, value }) => ({ label, value }));
  }, [useMockMode, apiBars, revPeriod, payments]);

  const peakBarIdx = useMemo(() => {
    let best = 0;
    barData.forEach((d, i) => {
      if (d.value >= (barData[best]?.value ?? 0)) best = i;
    });
    return best;
  }, [barData]);

  const activeBarIdx = hoveredBarIdx ?? peakBarIdx;
  const maxBarVal = Math.max(...barData.map((d) => d.value), 1);

  const todayAppointments = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const matchingToday = appointments
      .filter((a) => a.ApptDateTime.startsWith(todayIso))
      .sort((a, b) => a.ApptDateTime.localeCompare(b.ApptDateTime));
    const others = appointments
      .filter((a) => !a.ApptDateTime.startsWith(todayIso))
      .sort((a, b) => a.ApptDateTime.localeCompare(b.ApptDateTime));
    return [...matchingToday, ...others].slice(0, 5);
  }, [appointments]);

  const recentActivities = useMemo(() => {
    const items: string[] = [];
    const completedAppt = appointments.find((a) => a.Status === 'Completed');
    if (completedAppt) {
      const c = customers.find((x) => x.CustomerID === completedAppt.CustomerID);
      const last = c ? c.FullName.split(/\s+/).slice(-1)[0] : 'Client';
      items.push(`${last} completed her appointment`);
    }
    const latestPay = [...payments].sort((a, b) => b.PaymentDate.localeCompare(a.PaymentDate))[0];
    if (latestPay) {
      const appt = appointments.find((a) => a.AppointmentID === latestPay.AppointmentID);
      const c = appt ? customers.find((x) => x.CustomerID === appt.CustomerID) : undefined;
      const last = c ? c.FullName.split(/\s+/).slice(-1)[0] : 'Client';
      items.push(`${last} paid ₱${latestPay.Amount.toLocaleString()} via ${latestPay.Method}`);
    }
    if (lowStockSupplies[0]) {
      items.push(`${lowStockSupplies[0].SupplyName} reached its reorder level`);
    }
    if (items.length === 0) {
      items.push('All studio operations are up to date');
    }
    return items.slice(0, 3);
  }, [appointments, customers, payments, lowStockSupplies]);

  const netSign = metrics.netEarnings < 0 ? '−' : '';
  const absNet = Math.abs(metrics.netEarnings);
  const [netWhole, netDec] = absNet.toFixed(2).split('.');
  const formattedNetWhole = `${netSign}${Number(netWhole).toLocaleString()}`;

  const nextAppt = metrics.bookedAppts[0];
  const nextCust = nextAppt ? customers.find((c) => c.CustomerID === nextAppt.CustomerID) : undefined;

  return (
    <div className={styles.pageWrap}>
      <h1 className={styles.pageTitle}>Home</h1>

      <div className={styles.dashboardGrid}>
        {/* LEFT COLUMN (~40%): Welcome + Net Earnings + Studio Revenue */}
        <div className={styles.leftCol}>
          {/* Welcome Section */}
          <section className={styles.welcomeSection}>
            <img
              src={CHARACTER_ASSETS.owner.src}
              alt={CHARACTER_ASSETS.owner.alt}
              className={styles.welcomeAvatar}
            />
            <div style={{ minWidth: 0 }}>
              <span className={styles.eyebrow}>THE STUDIO JOURNAL</span>
              <h2 className={styles.greetingHeading}>{getGreeting()}</h2>
              <div className={styles.studioSub}>
                cLaws &amp; Order Nail Studio • Tibanga, Iligan City
              </div>
            </div>
          </section>

          {/* Net Earnings Hero Card */}
          <section
            className={`${styles.netCard} ${styles.interactiveCard}`}
            onClick={() => onNavigate('reports', 'overview')}
            role="button"
            tabIndex={0}
            aria-label="Open Financial Overview in Reports"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigate('reports', 'overview');
              }
            }}
          >
            <div className={styles.netLabel}>Net Earnings</div>
            <div className={`${styles.netAmountRow} tabular`}>
              <span className={styles.netPeso}>₱</span>
              <span className={styles.netWhole}>{formattedNetWhole}</span>
              <span className={styles.netDec}>.{netDec}</span>
            </div>
            <div className={styles.netPillsRow}>
              <div className={styles.netMiniPillWrap}>
                <span className={styles.netMiniLabel}>Sales</span>
                <span className={`${styles.netMiniPill} tabular`}>
                  ₱{metrics.totalSales.toLocaleString()}
                </span>
              </div>
              <div className={styles.netMiniPillWrap}>
                <span className={styles.netMiniLabel}>Refund</span>
                <span className={`${styles.netMiniPill} tabular`}>
                  ₱{metrics.totalRefunds.toLocaleString()}
                </span>
              </div>
            </div>
          </section>

          {/* Studio Revenue Section (Open, no outer card) */}
          <section className={styles.revenueSection}>
            <div className={styles.revHeader}>
              <div>
                <span className={styles.eyebrow}>REVENUE LEDGER</span>
                <h2
                  className={styles.sectionTitle}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onNavigate('reports', 'revenue')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onNavigate('reports', 'revenue');
                    }
                  }}
                >
                  Studio Revenue
                </h2>
                <div className={`${styles.revCollected} tabular`}>
                  Collected: <strong>₱{metrics.totalSales.toLocaleString()}</strong>
                </div>
              </div>

              <div className={styles.revControlsRight}>
                <div className={styles.pillToggle} role="group" aria-label="Revenue period">
                  {(['Weekly', 'Monthly'] as RevPeriod[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`${styles.pillBtn} ${revPeriod === p ? styles.pillBtnActive : ''}`}
                      onClick={() => {
                        setRevPeriod(p);
                        setHoveredBarIdx(null);
                      }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <div className={styles.periodLabel}>
                  Period: <strong>{revPeriod}</strong>
                </div>
              </div>
            </div>

            {/* 5-Bar Chart with Floating Frosted Tooltip */}
            <div className={styles.barsRow}>
              {barData.map((bar, idx) => {
                const isActive = idx === activeBarIdx;
                const heightPct =
                  maxBarVal > 0 && bar.value > 0
                    ? Math.max(30, Math.round((bar.value / maxBarVal) * 100))
                    : 24;
                return (
                  <div
                    key={`${bar.label}-${idx}`}
                    className={styles.barCol}
                    onMouseEnter={() => setHoveredBarIdx(idx)}
                    onMouseLeave={() => setHoveredBarIdx(null)}
                  >
                    <div className={styles.barTrack}>
                      <button
                        type="button"
                        className={`${styles.barPill} ${isActive ? styles.barPillActive : ''}`}
                        style={{ height: `${heightPct}%` }}
                        onFocus={() => setHoveredBarIdx(idx)}
                        onBlur={() => setHoveredBarIdx(null)}
                        aria-label={`${bar.label}: ₱${bar.value.toLocaleString()}`}
                      >
                        {isActive ? (
                          <span className={`${styles.floatingTooltip} tabular`}>
                            +₱{bar.value.toLocaleString()}
                          </span>
                        ) : null}
                        <span className={`${styles.barValInside} tabular`}>
                          +₱{bar.value.toLocaleString()}
                        </span>
                      </button>
                    </div>
                    <span className={styles.barDayLabel}>{bar.label}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* MIDDLE COLUMN (~27%): Expenses + Quick Book Folder + Today's Appointment */}
        <div className={styles.middleCol}>
          {/* Expenses Card */}
          <section
            className={`${styles.expensesCard} ${styles.interactiveCard}`}
            onClick={() => onNavigate('reports', 'expenses')}
            role="button"
            tabIndex={0}
            aria-label="Open Expense History in Reports"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigate('reports', 'expenses');
              }
            }}
          >
            <div className={styles.expensesLabel}>Expenses</div>
            <div className={`${styles.expensesAmount} tabular`}>
              ₱{metrics.totalExpenses.toLocaleString()}
            </div>
          </section>

          {/* Quick Book Card with Custom Folder-Like Silhouette */}
          <section className={styles.quickBookCard}>
            <svg
              className={styles.quickBookSvgBg}
              viewBox="0 0 327 189"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="qbGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#000000" />
                  <stop offset="55%" stopColor="#171719" />
                  <stop offset="100%" stopColor="#484848" />
                </linearGradient>
              </defs>
              <path
                d="M 20 0 L 188 0 C 204 0 210 26 228 26 L 307 26 Q 327 26 327 46 L 327 169 Q 327 189 307 189 L 20 189 Q 0 189 0 169 L 0 20 Q 0 0 20 0 Z"
                fill="url(#qbGrad)"
              />
            </svg>

            <span className={`${styles.bookedPill} tabular`}>{metrics.bookedCount} booked</span>

            <div className={styles.quickBookContent}>
              <span className={styles.qbEyebrow}>QUICK BOOK</span>
              <h3 className={styles.qbTitle}>Plot Next Set</h3>
              <p className={styles.qbNext}>
                {nextAppt
                  ? `Next: ${nextCust?.FullName ?? 'Client'} at ${nextAppt.ApptDateTime.slice(11, 16)}.`
                  : 'No upcoming appointments queued.'}
              </p>
              <button
                type="button"
                className={styles.newBookingCta}
                onClick={() => onNavigate('bookings')}
              >
                <Plus size={14} strokeWidth={2.2} /> New Booking
              </button>
            </div>
          </section>

          {/* Today's Appointment Section */}
          <section className={styles.appointmentsSection}>
            <div>
              <span className={styles.eyebrow}>APPOINTMENT JOURNAL</span>
              <h2 className={styles.sectionTitle}>Today&apos;s appointment</h2>
            </div>

            <div className={styles.apptList}>
              {todayAppointments.map((appt) => {
                const cust = customers.find((c) => c.CustomerID === appt.CustomerID);
                const svcNames = appointmentServices
                  .filter((as) => as.AppointmentID === appt.AppointmentID)
                  .map((as) => services.find((s) => s.ServiceID === as.ServiceID)?.ServiceName)
                  .filter(Boolean)
                  .join(', ');
                const isCompleted = appt.Status === 'Completed';
                const statusColor = isCompleted
                  ? '#22C55E'
                  : appt.Status === 'Booked'
                    ? '#0088FF'
                    : '#FF383C';

                return (
                  <div key={appt.AppointmentID} className={styles.apptRowOuter}>
                    <div
                      className={styles.apptRowCard}
                      onClick={() => onNavigate('bookings')}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') onNavigate('bookings');
                      }}
                    >
                      <img
                        src={CHARACTER_ASSETS.figmaApptTicket.src}
                        alt=""
                        aria-hidden="true"
                        className={styles.apptTicketBg}
                      />
                      <div className={styles.apptTicketInner}>
                        <ClientDoodleAvatar customerId={appt.CustomerID} size={28} />
                        <div className={styles.apptMeta}>
                          <div className={styles.apptName}>
                            {cust ? formatCommaFirstName(cust.FullName) : 'Client'}
                          </div>
                          <div className={`${styles.apptServiceTime} tabular`}>
                            {svcNames || 'Nail Set'} • {appt.ApptDateTime.slice(11, 16)}–
                            {appt.ApptEndTime.slice(11, 16)}
                          </div>
                        </div>
                        <span className={styles.apptStatus} style={{ color: statusColor }}>
                          {appt.Status}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`${styles.apptActionBtn} ${isCompleted ? styles.apptActionBtnCompleted : ''}`}
                      onClick={() => onNavigate('bookings')}
                      aria-label={`Open ${cust?.FullName ?? 'appointment'} in Bookings`}
                    >
                      {isCompleted ? (
                        <Check size={13} strokeWidth={1.75} />
                      ) : (
                        <img
                          src={CHARACTER_ASSETS.figmaApptAction.src}
                          alt=""
                          aria-hidden="true"
                          className={styles.apptActionSvg}
                        />
                      )}
                    </button>
                  </div>
                );
              })}

              {todayAppointments.length === 0 ? (
                <div style={{ fontSize: 12.5, color: '#777777', padding: '10px 0' }}>
                  No appointments scheduled for today.
                </div>
              ) : null}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (~33%): Storefront Illustration w/ Studio Checklist + Recent Activity */}
        <div className={styles.rightCol}>
          <div className={styles.storefrontWrap}>
            <div className={styles.storefrontFrame}>
              <img
                src={CHARACTER_ASSETS.figmaStorefront.src}
                alt={CHARACTER_ASSETS.figmaStorefront.alt}
                className={styles.storefrontImg}
              />

              {/* Dynamic HTML Studio Checklist anchored inside Vector.svg right interior wall */}
              <div className={styles.checklistOverlay}>
                <div className={styles.checklistTitle}>Studio Checklist</div>
                <div className={styles.checklistItem}>
                  <strong className="tabular">{metrics.bookedCount}</strong>
                  <span>upcoming appointments</span>
                </div>
                <div className={styles.checklistItem}>
                  <strong className="tabular">{metrics.pendingDesigns}</strong>
                  <span>pending nail designs</span>
                </div>
                <div className={styles.checklistItem}>
                  <strong className="tabular">{lowStockSupplies.length}</strong>
                  <span>supplies need restocking</span>
                </div>
                <div className={styles.checklistItem}>
                  <strong className="tabular">₱{metrics.outstandingBalance.toLocaleString()}</strong>
                  <span>outstanding balance</span>
                </div>
              </div>
            </div>
          </div>

          <section className={styles.recentActivitySection} aria-label="Recent Activity">
            <h2 className={styles.recentTitle}>Recent Activity</h2>
            <div className={styles.recentList}>
              {recentActivities.map((text, idx) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => setSelectedActivityIdx(idx)}
                  className={`${styles.recentItem} ${
                    selectedActivityIdx === idx ? styles.recentItemSelected : ''
                  }`}
                >
                  {text}
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
