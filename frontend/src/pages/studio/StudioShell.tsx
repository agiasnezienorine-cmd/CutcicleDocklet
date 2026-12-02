import { useMemo, useState } from 'react';
import {
  Bell,
  CalendarDays,
  CreditCard,
  FileBarChart2,
  FolderKanban,
  Home,
  LogOut,
  PackageOpen,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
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

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'bookings', label: 'Bookings', icon: CalendarDays },
  { id: 'clients', label: 'Clients', icon: Users },
  { id: 'services', label: 'Services', icon: FolderKanban },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'supplies', label: 'Supplies', icon: PackageOpen },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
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

      {/* Left Floating #141518 Dark Pill Rail */}
      <div className={styles.railWrap}>
        <aside className={styles.rail} aria-label="Studio Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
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
                <Icon size={18} strokeWidth={1.8} />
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
            <LogOut size={18} strokeWidth={1.8} />
          </button>
        </aside>
      </div>

      {/* Main Workspace */}
      <div className={styles.mainWrap}>
        {/* Top Navigation Bar */}
        <header className={styles.topNav}>
          <div className={styles.brandGroup}>
            <span className={styles.brandBadge}>
              <Sparkles size={17} strokeWidth={2} />
            </span>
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
              <Search size={15} />
            </button>
            <button
              type="button"
              className={styles.utilityCircle}
              onClick={() =>
                showAlert(
                  kpis.lowStock > 0 ? 'warning' : 'info',
                  kpis.lowStock > 0
                    ? `${kpis.lowStock} supply item(s) at or below reorder level (BR14).`
                    : 'All studio operations on track.'
                )
              }
              aria-label="Notifications"
            >
              <Bell size={15} />
              {kpis.lowStock > 0 ? <span className={styles.coralDot} /> : null}
            </button>
            <div className={styles.avatarCircle} title="Carlyn Faith Catane">
              CF
            </div>
          </div>
        </header>

        {/* Sub-Header Inline KPI Strip */}
        <div className={styles.subHeader}>
          <h1 className={styles.pageGreeting}>{pageTitle}</h1>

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

        {/* Global Alert Stack */}
        {alerts.length > 0 ? (
          <div className={styles.alertStack} role="status" aria-live="polite">
            {alerts.map((a) => {
              const cls =
                a.type === 'error'
                  ? styles.alertError
                  : a.type === 'warning'
                    ? styles.alertWarning
                    : a.type === 'success'
                      ? styles.alertSuccess
                      : '';
              return (
                <div
                  key={a.id}
                  className={`${styles.alertToast} ${cls}`}
                  style={{
                    opacity: a.exiting ? 0 : 1,
                    transform: a.exiting ? 'translateY(-4px)' : 'translateY(0)',
                    transition:
                      'opacity 250ms cubic-bezier(0.16, 1, 0.3, 1), transform 250ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <span>{a.message}</span>
                  <button
                    type="button"
                    className={styles.alertDismiss}
                    onClick={() => dismissAlert(a.id)}
                    aria-label="Dismiss alert"
                  >
                    <X size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        ) : null}

        {/* Active View with Staggered Entrance */}
        <main key={activeTab} className={styles.viewEnter}>
          {activeTab === 'home' && <HomePhase2 onNavigate={(t) => setActiveTab(t as TabId)} />}
          {activeTab === 'bookings' && <BookingsPhase2 />}
          {activeTab === 'clients' && <ClientsPhase2 />}
          {activeTab === 'services' && <ServicesPhase2 />}
          {activeTab === 'payments' && <PaymentsPhase2 />}
          {activeTab === 'supplies' && <SuppliesPhase2 />}
          {activeTab === 'reports' && <ReportsPhase2 />}
        </main>
      </div>

      {/* Mobile Floating Dark Pill Dock */}
      <nav className={styles.mobileDock} aria-label="Mobile Studio Dock">
        {NAV_ITEMS.filter((i) =>
          ['home', 'bookings', 'clients', 'payments', 'supplies'].includes(i.id)
        ).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`${styles.dockBtn} ${active ? styles.dockBtnActive : ''}`}
              onClick={() => setActiveTab(item.id)}
              aria-label={item.label}
            >
              <Icon size={18} strokeWidth={1.8} />
              {active ? <span>{item.label}</span> : null}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
