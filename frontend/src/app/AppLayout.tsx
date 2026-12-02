import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarDays,
  FileBarChart2,
  FolderKanban,
  Home,
  MoreHorizontal,
  PackageOpen,
  ReceiptText,
  Settings,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { MockModeBanner } from '../components/feedback/MockModeBanner';
import { STUDIO_MODULES, type StudioModuleId } from '../studio/studioModules';
import styles from './AppLayout.module.css';

function ModuleIcon({ id, size = 19 }: { id: StudioModuleId; size?: number }) {
  switch (id) {
    case 'home':
      return <Home size={size} aria-hidden="true" />;
    case 'bookings':
      return <CalendarDays size={size} aria-hidden="true" />;
    case 'clients':
      return <Users size={size} aria-hidden="true" />;
    case 'services':
      return <FolderKanban size={size} aria-hidden="true" />;
    case 'payments':
      return <ReceiptText size={size} aria-hidden="true" />;
    case 'supplies':
      return <PackageOpen size={size} aria-hidden="true" />;
    case 'reports':
      return <FileBarChart2 size={size} aria-hidden="true" />;
  }
}

const MOBILE_PRIMARY_IDS: StudioModuleId[] = ['home', 'bookings', 'clients', 'payments'];

export function AppLayout() {
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();

  const activeModule = STUDIO_MODULES.find((m) => location.pathname.startsWith(m.route));
  const isCustomCanvasRoute =
    location.pathname.startsWith('/home') ||
    location.pathname.startsWith('/bookings') ||
    location.pathname.startsWith('/clients');

  const pageTitle = activeModule
    ? activeModule.label
    : location.pathname.startsWith('/settings')
      ? 'Studio Settings'
      : 'Workspace';

  const mobilePrimary = STUDIO_MODULES.filter((m) => MOBILE_PRIMARY_IDS.includes(m.id));
  const mobileOverflow = STUDIO_MODULES.filter((m) => !MOBILE_PRIMARY_IDS.includes(m.id));

  return (
    <div className={styles.shell}>
      {/* Desktop & Tablet Slim 72px Left Icon Rail */}
      <aside className={styles.rail} aria-label="Studio module navigation">
        <Link
          to="/home"
          className={styles.brandMark}
          aria-label="cLaws & Order Nail Studio Home"
          title="cLaws & Order — CuticleDocklet"
        >
          CL
        </Link>

        <hr className={styles.railDivider} />

        <nav className={styles.railList} aria-label="Primary modules">
          {STUDIO_MODULES.map((mod) => (
            <NavLink
              key={mod.id}
              to={mod.route}
              title={mod.label}
              aria-label={mod.label}
              className={({ isActive }) =>
                `${styles.railItem} ${isActive ? styles.railItemActive : ''}`
              }
            >
              <ModuleIcon id={mod.id} />
            </NavLink>
          ))}
        </nav>

        <div className={styles.railFooter}>
          <NavLink
            to="/settings"
            title="Studio Settings & Annual Backup (BR20)"
            aria-label="Settings"
            className={({ isActive }) =>
              `${styles.railItem} ${isActive ? styles.railItemActive : ''}`
            }
          >
            <Settings size={19} aria-hidden="true" />
          </NavLink>
          <Link
            to="/"
            title="Return to Studio Entrance"
            aria-label="Return to Studio Entrance"
            className={styles.railItem}
          >
            <Sparkles size={18} aria-hidden="true" />
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={styles.mainWrap}>
        {!isCustomCanvasRoute ? (
          <header className={styles.workspaceTopBar}>
            <div className={styles.workspaceTopLeft}>
              <div>
                <h1 className={styles.workspaceHeading}>{pageTitle}</h1>
                <span className={styles.workspaceMaterial}>
                  cLaws &amp; Order Nail Studio • Tibanga, Iligan City
                </span>
              </div>
            </div>
            <MockModeBanner />
          </header>
        ) : null}

        <main
          className={`${styles.workspaceContent} ${
            !isCustomCanvasRoute ? styles.workspaceContentPadded : ''
          }`}
        >
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (< 640px) */}
      <nav className={styles.mobileBottomNav} aria-label="Mobile module navigation">
        {mobilePrimary.map((mod) => (
          <NavLink
            key={mod.id}
            to={mod.route}
            className={({ isActive }) =>
              `${styles.mobileNavItem} ${isActive ? styles.mobileNavItemActive : ''}`
            }
          >
            <ModuleIcon id={mod.id} size={18} />
            <span>{mod.label}</span>
          </NavLink>
        ))}

        <button
          type="button"
          className={`${styles.mobileNavItem} ${moreOpen ? styles.mobileNavItemActive : ''}`}
          onClick={() => setMoreOpen(true)}
          aria-expanded={moreOpen}
          aria-label="Open more studio modules"
        >
          <MoreHorizontal size={18} aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile "More" Drawer */}
      <AnimatePresence>
        {moreOpen ? (
          <>
            <motion.div
              className={styles.moreBackdrop}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
            />
            <motion.div
              className={styles.moreSheet}
              role="dialog"
              aria-modal="true"
              aria-label="More studio modules"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            >
              <div className={styles.moreHeader}>
                <h2>More Studio Modules</h2>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  aria-label="Close drawer"
                  style={{ padding: '0.4rem' }}
                >
                  <X size={20} />
                </button>
              </div>
              <div className={styles.moreGrid}>
                {mobileOverflow.map((mod) => (
                  <Link
                    key={mod.id}
                    to={mod.route}
                    className={styles.moreCard}
                    onClick={() => setMoreOpen(false)}
                  >
                    <ModuleIcon id={mod.id} size={18} />
                    <span>{mod.label}</span>
                  </Link>
                ))}
                <Link
                  to="/settings"
                  className={styles.moreCard}
                  onClick={() => setMoreOpen(false)}
                >
                  <Settings size={18} aria-hidden="true" />
                  <span>Settings</span>
                </Link>
                <Link
                  to="/"
                  className={styles.moreCard}
                  style={{ gridColumn: '1 / -1' }}
                  onClick={() => setMoreOpen(false)}
                >
                  <Sparkles size={18} aria-hidden="true" />
                  <span>Return to Studio Entrance</span>
                </Link>
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
