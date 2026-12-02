import { useState } from 'react';
import { useAlerts } from '../../context/AlertContext';
import { useStore } from '../../context/StoreContext';
import { BookingsWireframe } from './BookingsWireframe';
import { ClientsWireframe } from './ClientsWireframe';
import { HomeWireframe } from './HomeWireframe';
import { LoginView } from './LoginView';
import { PaymentsWireframe } from './PaymentsWireframe';
import { ReportsWireframe } from './ReportsWireframe';
import { ServicesWireframe } from './ServicesWireframe';
import { SuppliesWireframe } from './SuppliesWireframe';
import styles from './wireframe.module.css';

type TabId =
  | 'home'
  | 'bookings'
  | 'clients'
  | 'services'
  | 'payments'
  | 'supplies'
  | 'reports';

const TABS: { id: TabId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'bookings', label: 'Bookings' },
  { id: 'clients', label: 'Clients' },
  { id: 'services', label: 'Services' },
  { id: 'payments', label: 'Payments & Refunds' },
  { id: 'supplies', label: 'Supplies' },
  { id: 'reports', label: 'Reports & BR20' },
];

export function WireframeShell() {
  const { isAuthenticated, logout } = useStore();
  const { alerts, dismissAlert } = useAlerts();
  const [activeTab, setActiveTab] = useState<TabId>('home');

  const renderAlerts = () =>
    alerts.length > 0 ? (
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
              className={`${styles.alertBox} ${cls}`}
              style={{
                opacity: a.exiting ? 0 : 1,
                transform: a.exiting ? 'translateY(-4px)' : 'translateY(0)',
                transition:
                  'opacity 250ms cubic-bezier(0.16, 1, 0.3, 1), transform 250ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <span>{a.message}</span>
              <button type="button" className={styles.btn} onClick={() => dismissAlert(a.id)}>
                Dismiss
              </button>
            </div>
          );
        })}
      </div>
    ) : null;

  if (!isAuthenticated) {
    return (
      <div className={styles.shell}>
        {renderAlerts()}
        <LoginView />
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <header className={styles.topBar}>
        <div>
          <strong>CuticleDocklet — Phase 1 Wireframe</strong>{' '}
          <span className={styles.muted}>
            (cLaws &amp; Order Nail Studio • Tibanga, Iligan City)
          </span>
        </div>
        <button type="button" className={styles.btn} onClick={logout}>
          Log Out (BR19)
        </button>
      </header>

      <nav className={styles.nav} aria-label="Wireframe navigation">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`${styles.navBtn} ${activeTab === t.id ? styles.navBtnActive : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {renderAlerts()}

      <main className={styles.main}>
        {activeTab === 'home' && <HomeWireframe onNavigate={(t) => setActiveTab(t as TabId)} />}
        {activeTab === 'bookings' && <BookingsWireframe />}
        {activeTab === 'clients' && <ClientsWireframe />}
        {activeTab === 'services' && <ServicesWireframe />}
        {activeTab === 'payments' && <PaymentsWireframe />}
        {activeTab === 'supplies' && <SuppliesWireframe />}
        {activeTab === 'reports' && <ReportsWireframe />}
      </main>
    </div>
  );
}
