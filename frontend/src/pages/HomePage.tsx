import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  AtSign,
  Bell,
  ChevronRight,
  Clock,
  MoreHorizontal,
  Package,
  Search,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  SEED_APPOINTMENTS,
  SEED_CUSTOMERS,
  SEED_PAYMENTS,
  SEED_PURCHASES,
  SEED_REFUNDS,
  SEED_SUPPLIES,
} from '../services/mocks/studioSeed';
import styles from './HomePage.module.css';

type Period = 'Daily' | 'Weekly' | 'Monthly';

function formatTime(iso: string) {
  const date = new Date(iso);
  return date.toLocaleTimeString('en-PH', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function HomePage() {
  const [period, setPeriod] = useState<Period>('Weekly');
  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  // Active low-stock supplies (BR14: IsActive && Quantity <= ReorderLevel)
  const lowStockSupplies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEED_SUPPLIES.filter((s) => s.isActive && s.quantity <= s.reorderLevel).filter(
      (s) =>
        !q ||
        s.supplyName.toLowerCase().includes(q) ||
        (s.brand && s.brand.toLowerCase().includes(q))
    );
  }, [query]);

  // Pending designs (BR9: DesignReceived === false on Booked appointments)
  const pendingDesigns = useMemo(
    () => SEED_APPOINTMENTS.filter((a) => a.status === 'Booked' && !a.designReceived),
    []
  );

  // Filtered appointments for Today's / Upcoming list (3 rows, middle row elevated)
  const visibleAppointments = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = SEED_APPOINTMENTS.filter(
      (a) =>
        !q ||
        a.customerName.toLowerCase().includes(q) ||
        a.services.some((s) => s.serviceName.toLowerCase().includes(q)) ||
        a.bookingSource.toLowerCase().includes(q)
    );
    return list.slice(0, 3);
  }, [query]);

  // BR18 Earnings Calculation (Sales - Refunds - Expenses)
  const pulseMetrics = useMemo(() => {
    const baseSales = SEED_PAYMENTS.reduce((sum, p) => sum + p.amount, 0);
    const cashSales = SEED_PAYMENTS.filter((p) => p.method === 'Cash').reduce(
      (sum, p) => sum + p.amount,
      0
    );
    const gcashSales = SEED_PAYMENTS.filter((p) => p.method === 'GCash').reduce(
      (sum, p) => sum + p.amount,
      0
    );
    const refunds = SEED_REFUNDS.reduce((sum, r) => sum + r.amount, 0);
    const expenses = SEED_PURCHASES.reduce((sum, pur) => sum + pur.totalCost, 0);

    // Scale cleanly for Daily / Weekly / Monthly view
    const factor = period === 'Daily' ? 0.35 : period === 'Weekly' ? 1 : 3.2;
    const sales = Math.round(baseSales * factor);
    const cash = Math.round(cashSales * factor);
    const gcash = Math.round(gcashSales * factor);
    const exp = Math.round((period === 'Daily' ? 0 : expenses) * (period === 'Monthly' ? 1.8 : 1));
    const ref = Math.round(refunds * (period === 'Daily' ? 0 : 1));
    const earnings = sales - ref - exp;

    return { sales, cash, gcash, refunds: ref, expenses: exp, earnings };
  }, [period]);

  const totalAlerts = lowStockSupplies.length + pendingDesigns.length;
  const activeBookedCount = SEED_APPOINTMENTS.filter((a) => a.status === 'Booked').length;
  const activeSupplyCount = SEED_SUPPLIES.filter((s) => s.isActive).length;

  return (
    <div className={styles.homeLayout}>
      {/* Center Bento Workspace */}
      <div className={styles.bentoMain}>
        {/* Top Greeting & Search Header */}
        <header className={styles.topHeader}>
          <div className={styles.greetingBlock}>
            <h1 className={styles.greetingTitle}>Hi, Carlyn</h1>
            <p className={styles.greetingSub}>
              cLaws &amp; Order Nail Studio • Tibanga, Iligan City
            </p>
          </div>

          <div className={styles.headerActions}>
            <div className={styles.searchWrap}>
              <Search size={15} className={styles.searchIcon} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sets, clients, supplies..."
                aria-label="Search studio records"
                className={styles.searchInput}
              />
            </div>

            <div className={styles.bellWrap}>
              <button
                type="button"
                className={styles.bellBtn}
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label={`Studio notifications (${totalAlerts})`}
                aria-expanded={notifOpen}
              >
                <Bell size={17} aria-hidden="true" />
                {totalAlerts > 0 ? <span className={styles.bellBadge}>{totalAlerts}</span> : null}
              </button>

              {notifOpen ? (
                <div className={styles.notifPopover} role="region" aria-label="Notifications">
                  <div className={styles.notifHeader}>
                    <span>Studio Alerts</span>
                    <span>{totalAlerts} active</span>
                  </div>
                  <div className={styles.notifList}>
                    {pendingDesigns.map((appt) => (
                      <div key={`design-${appt.id}`} className={styles.notifItem}>
                        <span className={styles.notifDot} />
                        <span>
                          <strong>{appt.customerName}</strong> — design inspo not yet received
                          (BR9)
                        </span>
                      </div>
                    ))}
                    {lowStockSupplies.slice(0, 3).map((sup) => (
                      <div key={`sup-${sup.id}`} className={styles.notifItem}>
                        <span className={styles.notifDot} />
                        <span>
                          <strong>{sup.supplyName}</strong> low stock ({sup.quantity} left)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {/* 2-Column Bento Grid */}
        <div className={styles.bentoGrid}>
          {/* Top-Left: Studio Pulse & Earnings */}
          <section className={styles.card} aria-labelledby="pulse-heading">
            <div className={styles.cardHeader}>
              <div>
                <h2 id="pulse-heading" className={styles.cardTitle}>
                  Studio Pulse &amp; Earnings
                </h2>
                <p className={styles.cardSubtitle}>
                  Net = Sales − Refunds − Expenses (BR18)
                </p>
              </div>
              <div className={styles.periodToggle} role="group" aria-label="Earnings period">
                {(['Daily', 'Weekly', 'Monthly'] as Period[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriod(p)}
                    className={`${styles.periodBtn} ${
                      period === p ? styles.periodBtnActive : ''
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.pulseCanvas}>
              {/* Monochrome/Tonal Dot-Matrix & Sparkline SVG */}
              <svg
                className={styles.pulseBgSvg}
                viewBox="0 0 420 180"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <pattern
                    id="dotGrid"
                    x="0"
                    y="0"
                    width="14"
                    height="14"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="2" cy="2" r="1.3" fill="#98A2B3" />
                  </pattern>
                </defs>
                <rect width="420" height="180" fill="url(#dotGrid)" />
                <path
                  d="M24 126 C80 120, 110 72, 168 82 C226 92, 260 44, 322 52 C356 56, 384 36, 404 28"
                  stroke="#0B101B"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="168" cy="82" r="4.5" fill="#0B101B" />
                <circle cx="322" cy="52" r="4.5" fill="#0B101B" />
              </svg>

              <div className={styles.pulseStatsGrid}>
                <div className={styles.pulseStatPill}>
                  <span className={styles.pulseStatLabel}>{period} Sales</span>
                  <span className={styles.pulseStatValue}>
                    ₱{pulseMetrics.sales.toLocaleString()}
                  </span>
                  <span className={styles.pulseStatMeta}>
                    Cash ₱{pulseMetrics.cash.toLocaleString()} • GCash ₱
                    {pulseMetrics.gcash.toLocaleString()}
                  </span>
                </div>

                <div className={`${styles.pulseStatPill} ${styles.pulseStatPillDark}`}>
                  <span className={styles.pulseStatLabel}>Net Earnings</span>
                  <span className={styles.pulseStatValue}>
                    ₱{pulseMetrics.earnings.toLocaleString()}
                  </span>
                  <span className={styles.pulseStatMeta}>
                    Exp ₱{pulseMetrics.expenses.toLocaleString()} • Ref ₱
                    {pulseMetrics.refunds.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Top-Right: Low Stock Alerts */}
          <section className={styles.card} aria-labelledby="stock-heading">
            <div className={styles.cardHeader}>
              <div>
                <h2 id="stock-heading" className={styles.cardTitle}>
                  Low Stock Alerts
                </h2>
                <p className={styles.cardSubtitle}>Active supplies ≤ reorder level (BR14)</p>
              </div>
              <Link to="/supplies" className={styles.viewAllLink}>
                View All <ChevronRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className={styles.stockList}>
              {lowStockSupplies.slice(0, 4).map((sup) => (
                <div key={sup.id} className={styles.stockRow}>
                  <div className={styles.stockAvatar}>
                    <Package size={16} aria-hidden="true" />
                  </div>
                  <div className={styles.stockInfo}>
                    <div className={styles.stockName}>{sup.supplyName}</div>
                    <div className={styles.stockMeta}>
                      {sup.brand ?? 'Generic'} • Reorder ≤ {sup.reorderLevel}
                    </div>
                  </div>
                  <span className={styles.stockQtyBadge}>
                    <span className={styles.stockAlertDot} />
                    {sup.quantity} left
                  </span>
                </div>
              ))}
              {lowStockSupplies.length === 0 ? (
                <p className={styles.cardSubtitle}>All active supplies are well-stocked.</p>
              ) : null}
            </div>
          </section>

          {/* Bottom-Left: Today's Appointments (Signature Pop-Out Middle Row) */}
          <section className={styles.card} aria-labelledby="appts-heading">
            <div className={styles.cardHeader}>
              <div>
                <h2 id="appts-heading" className={styles.cardTitle}>
                  Today&apos;s Appointments
                </h2>
                <p className={styles.cardSubtitle}>
                  30-min solo prep buffer enforced before each set (BR8)
                </p>
              </div>
              <Link to="/bookings" className={styles.viewAllLink}>
                View All <ChevronRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className={styles.apptList}>
              {visibleAppointments.map((appt, idx) => {
                const isElevated = idx === 1 || (visibleAppointments.length === 1 && idx === 0);
                const serviceSummary = appt.services.map((s) => s.serviceName).join(' + ');
                return (
                  <div
                    key={appt.id}
                    className={`${styles.apptRow} ${isElevated ? styles.apptRowElevated : ''}`}
                  >
                    <div className={styles.apptLeft}>
                      <div className={styles.apptAvatar}>{getInitials(appt.customerName)}</div>
                      <div className={styles.apptDetails}>
                        <div className={styles.apptCustomer}>
                          <span>{appt.customerName}</span>
                          {appt.withHairService ? (
                            <span className={styles.apptChip}>• Hair Promo ₱300</span>
                          ) : null}
                        </div>
                        <div className={styles.apptServiceLine}>{serviceSummary}</div>
                        <div className={styles.apptMetaRow}>
                          <span className={styles.apptChip}>
                            <Clock size={11} aria-hidden="true" />
                            {formatTime(appt.apptDateTime)} – {formatTime(appt.apptEndTime)} (30m
                            prep)
                          </span>
                          <span className={styles.apptChip}>
                            {appt.bookingSource === 'Instagram' ? (
                              <AtSign size={11} aria-hidden="true" />
                            ) : (
                              <UserCheck size={11} aria-hidden="true" />
                            )}
                            {appt.bookingSource}
                          </span>
                          <span className={styles.apptChip}>
                            <span
                              className={`${styles.designDot} ${
                                appt.designReceived
                                  ? styles.designDotReady
                                  : styles.designDotPending
                              }`}
                            />
                            {appt.designReceived ? 'Design Ready' : 'Design Needed'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Link to="/bookings" className={styles.apptActionBtn}>
                      {appt.status}
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Bottom-Right: Log Quick Entry */}
          <section className={styles.quickEntryCard} aria-labelledby="quick-entry-heading">
            <div className={styles.quickEntryTop}>
              <h2 id="quick-entry-heading" className={styles.cardTitle}>
                Log Quick Entry
              </h2>
              <span className={styles.quickEntryBadge}>&lt; 1 min</span>
            </div>

            <div className={styles.quickEntryIllo} aria-hidden="true">
              <svg width="148" height="104" viewBox="0 0 148 104" fill="none">
                {/* UV Lamp */}
                <path
                  d="M22 78 C22 52, 66 52, 66 78 Z"
                  fill="#FFFFFF"
                  stroke="#0B101B"
                  strokeWidth="1.8"
                />
                <rect x="28" y="76" width="32" height="5" rx="2.5" fill="#0B101B" />
                <circle cx="44" cy="64" r="3" fill="#E4E7EC" stroke="#0B101B" strokeWidth="1.4" />
                {/* Gel Polish Bottle */}
                <rect
                  x="82"
                  y="46"
                  width="24"
                  height="35"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#0B101B"
                  strokeWidth="1.8"
                />
                <rect x="89" y="27" width="10" height="19" rx="2" fill="#0B101B" />
                <rect x="86" y="56" width="16" height="14" rx="2" fill="#F2F4F7" />
                {/* Nail Detail Brush */}
                <path d="M120 26 L126 78" stroke="#0B101B" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M119 20 L121 27" stroke="#667085" strokeWidth="1.8" strokeLinecap="round" />
                <Sparkles size={14} x="68" y="22" color="#0B101B" />
              </svg>
            </div>

            <Link to="/bookings?new=1" className={styles.quickEntryCta}>
              <div>
                <div className={styles.quickEntryCtaTitle}>New Appointment</div>
                <div className={styles.quickEntryCtaSub}>
                  Book set, check 30m prep &amp; log payment
                </div>
              </div>
              <span className={styles.quickEntryCircle}>
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Link>
          </section>
        </div>
      </div>

      {/* Right Profile Panel (310px on Desktop) */}
      <aside className={styles.profilePanel} aria-label="Owner profile">
        <div>
          <div className={styles.profileHeader}>
            <h2 className={styles.profileHeaderTitle}>My Profile</h2>
            <Link
              to="/settings"
              className={styles.profileMoreBtn}
              aria-label="Studio settings"
              title="Studio settings"
            >
              <MoreHorizontal size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className={styles.profileCenter}>
            <div className={styles.profileAvatarRing}>
              <div className={styles.profileAvatar}>CF</div>
            </div>
            <div className={styles.profileName}>Carlyn Faith Catane</div>
            <div className={styles.profileRole}>Solo Nail Tech • Tibanga, Iligan City</div>

            <div className={styles.dualStatPill}>
              <div className={styles.dualStatItem}>
                <span className={styles.dualStatLabel}>Active Sets</span>
                <span className={styles.dualStatValue}>{activeBookedCount} Booked</span>
              </div>
              <div className={styles.dualStatDivider} />
              <div className={styles.dualStatItem}>
                <span className={styles.dualStatLabel}>Clients / Stock</span>
                <span className={styles.dualStatValue}>
                  {SEED_CUSTOMERS.length} / {activeSupplyCount}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Monochrome/Tonal Studio Vector Illustration */}
        <div className={styles.profileIllustration} aria-hidden="true">
          <svg width="100%" viewBox="0 0 310 190" fill="none">
            <rect width="310" height="190" fill="#F5F6F8" />
            {/* Studio Window */}
            <rect
              x="28"
              y="22"
              width="92"
              height="68"
              rx="10"
              fill="#FFFFFF"
              stroke="#E4E7EC"
              strokeWidth="1.5"
            />
            <line x1="74" y1="22" x2="74" y2="90" stroke="#E4E7EC" strokeWidth="1.5" />
            <line x1="28" y1="56" x2="120" y2="56" stroke="#E4E7EC" strokeWidth="1.5" />
            {/* Layered Monochrome Hills / Horizon */}
            <path d="M0 142 Q78 106 160 134 T310 120 L310 190 L0 190 Z" fill="#E4E7EC" />
            <path d="M0 160 Q95 130 195 152 T310 142 L310 190 L0 190 Z" fill="#0B101B" />
            {/* Nail Studio Desk & Lamp */}
            <rect
              x="162"
              y="98"
              width="120"
              height="10"
              rx="5"
              fill="#FFFFFF"
              stroke="#0B101B"
              strokeWidth="1.8"
            />
            <line x1="180" y1="108" x2="180" y2="152" stroke="#0B101B" strokeWidth="2.5" />
            <line x1="264" y1="108" x2="264" y2="152" stroke="#0B101B" strokeWidth="2.5" />
            {/* Desk Lamp */}
            <path d="M236 98 L244 64 L224 58" stroke="#0B101B" strokeWidth="2" strokeLinecap="round" />
            <path d="M214 58 L234 52 L228 65 Z" fill="#0B101B" />
            {/* Polish Bottles on Desk */}
            <rect x="188" y="84" width="10" height="14" rx="2" fill="#0B101B" />
            <rect x="202" y="86" width="10" height="12" rx="2" fill="#667085" />
          </svg>
        </div>
      </aside>
    </div>
  );
}
