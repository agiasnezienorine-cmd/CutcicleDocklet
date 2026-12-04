import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CalendarX,
  CheckCircle,
  Info,
  Receipt,
  Warning,
  X as PhX,
  XCircle,
} from '@phosphor-icons/react';
import { StudioIcon, type StudioIconName } from '../../components/ui/StudioIcon';
import { useAlerts } from '../../context/AlertContext';
import { useStore } from '../../context/StoreContext';
import { BookingsPhase2 } from './BookingsPhase2';
import { ClientsPhase2 } from './ClientsPhase2';
import { HomePhase2 } from './HomePhase2';
import { LoginPhase2 } from './LoginPhase2';
import { PaymentsPhase2 } from './PaymentsPhase2';
import { ReportsPhase2 } from './ReportsPhase2';
import { ServicesPhase2 } from './ServicesPhase2';
import { SuppliesPhase2 } from './SuppliesPhase2';
import styles from './StudioShell.module.css';

type TabId =
  | 'home'
  | 'bookings'
  | 'clients'
  | 'services'
  | 'payments'
  | 'supplies'
  | 'reports';

const NAV_ITEMS: Array<{ id: TabId; label: string; iconName: StudioIconName }> = [
  { id: 'home', label: 'Home', iconName: 'home' },
  { id: 'bookings', label: 'Bookings', iconName: 'bookings' },
  { id: 'clients', label: 'Clients', iconName: 'clients' },
  { id: 'services', label: 'Services', iconName: 'services' },
  { id: 'payments', label: 'Payments', iconName: 'payments' },
  { id: 'supplies', label: 'Supplies', iconName: 'supplies' },
  { id: 'reports', label: 'Reports', iconName: 'reports' },
];

export function StudioShell() {
  const {
    isAuthenticated,
    logout,
    appointments,
    customers,
    payments,
    lowStockSupplies,
  } = useStore();
  const { alerts, dismissAlert, showAlert } = useAlerts();
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [reportsSection, setReportsSection] = useState<'overview' | 'revenue' | 'expenses'>('overview');
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [moreOpen]);

  const activeIdx = NAV_ITEMS.findIndex((item) => item.id === activeTab);

  const kpis = useMemo(() => {
    const totalSales = payments.reduce((s, p) => s + p.Amount, 0);
    const todaySets = appointments.filter((a) => a.Status === 'Booked').length;
    return {
      totalSales,
      activeClients: customers.length,
      lowStock: lowStockSupplies.length,
      todaySets,
    };
  }, [payments, customers.length, lowStockSupplies.length, appointments]);

  if (!isAuthenticated) {
    return <LoginPhase2 />;
  }

  const pageTitle =
    activeTab === 'home'
      ? 'Good morning, Carlyn'
      : NAV_ITEMS.find((i) => i.id === activeTab)?.label ?? 'CuticleDocklet';

  return (
    <div className={styles.shell}>
      <div className={styles.ambientOrbs} aria-hidden="true">
        <div className={styles.orbCoral} />
        <div className={styles.orbIndigo} />
        <div className={styles.orbMint} />
      </div>

      {/* Left Floating Cobalt Pill Rail */}
      <div className={styles.railWrap}>
        <aside className={styles.rail} aria-label="Studio Navigation">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.railBtn} ${active ? styles.railBtnActive : ''}`}
                onClick={() => setActiveTab(item.id)}
                title={item.label}
                aria-label={item.label}
              >
                <StudioIcon name={item.iconName} size={18} active={active} />
              </button>
            );
          })}
          <button
            type="button"
            className={styles.railBtn}
            onClick={logout}
            title="Log Out"
            aria-label="Log Out"
          >
            <StudioIcon name="logout" size={18} />
          </button>
        </aside>
      </div>

      {/* Main Workspace */}
      <div className={styles.mainWrap}>
        {/* Top Navigation Bar */}
        <header className={styles.topNav}>
          <div className={styles.brandGroup}>
            <img
              src="/logo-mascot.png"
              alt="CuticleDocklet mascot"
              className={styles.brandMascot}
            />
            <span className={styles.brandName}>CuticleDocklet</span>
          </div>

          <nav className={styles.topPillTrack} aria-label="Primary Tabs">
            <span
              className={styles.slidingThumb}
              style={{ transform: `translateX(${activeIdx * 100}%)` }}
              aria-hidden="true"
            />
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`${styles.topPillBtn} ${activeTab === item.id ? styles.topPillBtnActive : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className={styles.utilityGroup}>
            <button
              type="button"
              className={styles.utilityCircle}
              onClick={() => setActiveTab('clients')}
              aria-label="Quick client lookup"
            >
              <StudioIcon name="search" size={15} />
            </button>
            <button
              type="button"
              className={styles.utilityCircle}
              onClick={() =>
                showAlert(
                  kpis.lowStock > 0 ? 'warning' : 'info',
                  kpis.lowStock > 0
                    ? `${kpis.lowStock} active supply item(s) at or below reorder level.`
                    : 'All studio operations on track.'
                )
              }
              aria-label="Notifications"
            >
              <StudioIcon name="bell" size={15} active={kpis.lowStock > 0} />
              {kpis.lowStock > 0 ? <span className={styles.coralDot} /> : null}
            </button>
            <div
              className={styles.avatarCircle}
              title="Carlyn Faith Catane"
              style={{ backgroundColor: 'transparent', border: 'none', overflow: 'visible' }}
            >
              <img
                src="/monoline/carlyn-owner.svg"
                alt="Carlyn Faith Catane"
                style={{ width: 34, height: 34, objectFit: 'contain' }}
              />
            </div>
          </div>
        </header>

        {/* Sub-Header Inline KPI Strip (Home renders its own Studio Introduction) */}
        {activeTab !== 'home' ? (
          <div className={styles.subHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1 className={styles.pageGreeting}>{pageTitle}</h1>
            </div>

            <div className={styles.inlineKpiStrip}>
              <div className={styles.inlineKpiItem}>
                <span className={styles.inlineKpiVal}>₱{kpis.totalSales.toLocaleString()}</span>
                <span className={styles.inlineKpiLabel}>Total Sales</span>
              </div>
              <div className={styles.inlineKpiItem}>
                <span className={styles.inlineKpiVal}>{kpis.activeClients}</span>
                <span className={styles.inlineKpiLabel}>Active Clients</span>
              </div>
              <div className={styles.inlineKpiItem}>
                <span className={styles.inlineKpiVal} style={{ color: kpis.lowStock > 0 ? '#E63935' : '#141518' }}>
                  {kpis.lowStock}
                </span>
                <span className={styles.inlineKpiLabel}>Low Stock</span>
              </div>
              <div className={styles.inlineKpiItem}>
                <span className={styles.inlineKpiVal}>{kpis.todaySets}</span>
                <span className={styles.inlineKpiLabel}>Today&apos;s Sets</span>
              </div>
            </div>
          </div>
        ) : null}

        {/* Global Alert Stack — White iOS Cards, Top-Right Desktop/Tablet, Bottom Above Dock on Phone */}
        {alerts.length > 0 ? (
          <div className={styles.alertStack} role="status" aria-live="polite">
            {alerts.map((a) => {
              const meta =
                a.type === 'success'
                  ? { cls: styles.iconSuccess, Icon: CheckCircle }
                  : a.type === 'notification'
                    ? { cls: styles.iconLavender, Icon: Bell }
                    : a.type === 'warning'
                      ? { cls: styles.iconWarning, Icon: Warning }
                      : a.type === 'error'
                        ? { cls: styles.iconError, Icon: XCircle }
                        : a.type === 'cancelled'
                          ? { cls: styles.iconRose, Icon: CalendarX }
                          : a.type === 'payment'
                            ? { cls: styles.iconSuccess, Icon: Receipt }
                            : { cls: styles.iconInfo, Icon: Info };
              const Icon = meta.Icon;
              return (
                <div
                  key={a.id}
                  className={styles.alertToast}
                  style={{
                    opacity: a.exiting ? 0 : 1,
                    transform: a.exiting ? 'translateY(-4px)' : 'translateY(0)',
                    transition:
                      'opacity 220ms cubic-bezier(0.16, 1, 0.3, 1), transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <span className={`${styles.alertIconBox} ${meta.cls}`} aria-hidden="true">
                    <Icon size={17} weight="duotone" />
                  </span>
                  <span className={styles.alertMsg}>{a.message}</span>
                  <button
                    type="button"
                    className={styles.alertDismiss}
                    onClick={() => dismissAlert(a.id)}
                    aria-label="Dismiss alert"
                  >
                    <PhX size={14} weight="bold" />
                  </button>
                </div>
              );
            })}
          </div>
        ) : null}

        {/* Active View with Staggered Entrance */}
        <main key={activeTab} className={styles.viewEnter}>
          {activeTab === 'home' && (
            <HomePhase2
              onNavigate={(t, section) => {
                if (section) setReportsSection(section);
                setActiveTab(t as TabId);
              }}
            />
          )}
          {activeTab === 'bookings' && <BookingsPhase2 />}
          {activeTab === 'clients' && <ClientsPhase2 />}
          {activeTab === 'services' && <ServicesPhase2 />}
          {activeTab === 'payments' && <PaymentsPhase2 />}
          {activeTab === 'supplies' && <SuppliesPhase2 />}
          {activeTab === 'reports' && (
            <ReportsPhase2
              initialSection={reportsSection}
              onSectionChange={setReportsSection}
              onNavigate={(t) => setActiveTab(t as TabId)}
            />
          )}
        </main>
      </div>

      {/* Mobile More Frosted Sheet */}
      {moreOpen ? (
        <div
          className={styles.moreBackdrop}
          onClick={() => setMoreOpen(false)}
          role="dialog"
          aria-label="More studio modules"
        >
          <div className={styles.moreSheet} onClick={(e) => e.stopPropagation()}>
            <div className={styles.moreSheetHeader}>
              <span>More Modules</span>
              <button
                type="button"
                className={styles.moreCloseBtn}
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
              >
                <PhX size={15} />
              </button>
            </div>
            <div className={styles.moreSheetGrid}>
              {NAV_ITEMS.filter((i) => ['services', 'supplies', 'reports'].includes(i.id)).map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`${styles.moreItemBtn} ${active ? styles.moreItemBtnActive : ''}`}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMoreOpen(false);
                    }}
                  >
                    <StudioIcon name={item.iconName} size={18} active={active} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                className={styles.moreItemBtn}
                onClick={() => {
                  setMoreOpen(false);
                  logout();
                }}
              >
                <StudioIcon name="logout" size={17} />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Mobile Floating Pill Dock */}
      <nav className={styles.mobileDock} aria-label="Mobile Studio Dock">
        {NAV_ITEMS.filter((i) =>
          ['home', 'bookings', 'clients', 'payments'].includes(i.id)
        ).map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`${styles.dockBtn} ${active ? styles.dockBtnActive : ''}`}
              onClick={() => {
                setActiveTab(item.id);
                setMoreOpen(false);
              }}
              aria-label={item.label}
            >
              <StudioIcon name={item.iconName} size={18} active={active} />
              {active ? <span>{item.label}</span> : null}
            </button>
          );
        })}
        <button
          type="button"
          className={`${styles.dockBtn} ${
            ['services', 'supplies', 'reports'].includes(activeTab) ? styles.dockBtnActive : ''
          }`}
          onClick={() => setMoreOpen((v) => !v)}
          aria-label="More"
          aria-expanded={moreOpen}
        >
          <StudioIcon name="more" size={18} active={['services', 'supplies', 'reports'].includes(activeTab)} />
          {['services', 'supplies', 'reports'].includes(activeTab) ? (
            <span>{NAV_ITEMS.find((i) => i.id === activeTab)?.label}</span>
          ) : null}
        </button>
      </nav>
    </div>
  );
}
