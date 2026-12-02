import { useCallback, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Palette } from 'lucide-react';
import {
  StudioObjectArtwork,
  StudioPlantProp,
  UvNailLampProp,
} from '../assets/studio/StudioObjects';
import { MockModeBanner } from '../components/feedback/MockModeBanner';
import { useAsyncData } from '../hooks/useAsyncData';
import { studioRepository } from '../services/api/studioRepository';
import type { StudioEntranceCounts } from '../types/domain';
import { STUDIO_MODULES, type StudioModuleId } from './studioModules';
import styles from './CentralizedStudio.module.css';

function getModuleBadge(
  id: StudioModuleId,
  counts: StudioEntranceCounts | null,
): { text: string; alert?: boolean } | null {
  if (!counts) return null;

  switch (id) {
    case 'home':
      return counts.pendingDesignCount > 0
        ? { text: `${counts.pendingDesignCount} pending` }
        : null;
    case 'bookings':
      return { text: `${counts.todayBookingsCount} today` };
    case 'services':
      return { text: `${counts.servicesCount} items` };
    case 'clients':
      return { text: `${counts.totalClientsCount} clients` };
    case 'payments':
      return counts.unpaidAppointmentsCount > 0
        ? { text: `${counts.unpaidAppointmentsCount} unpaid`, alert: true }
        : { text: 'All paid' };
    case 'supplies':
      return counts.activeLowStockCount > 0
        ? { text: `${counts.activeLowStockCount} low`, alert: true }
        : { text: 'Stock OK' };
    case 'reports':
      return { text: `₱${counts.monthlyEarnings.toLocaleString()}` };
  }
}

export function CentralizedStudio() {
  const fetchCounts = useCallback(() => studioRepository.getEntranceCounts(), []);
  const { data: counts } = useAsyncData(fetchCounts, [
    'dashboard',
    'bookings',
    'clients',
    'services',
    'payments',
    'supplies',
  ]);

  const wallModules = STUDIO_MODULES.filter((m) => m.placement === 'wall');
  const tableModules = STUDIO_MODULES.filter((m) => m.placement === 'table');
  const homeModule = STUDIO_MODULES[0];
  const mobileGridModules = STUDIO_MODULES.slice(1);

  return (
    <div className={styles.studioPage}>
      <header className={styles.topBar}>
        <div className={styles.brandGroup}>
          <div className={styles.brandStamp} aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
              <path
                d="M16 5c-3.5 0-6.2 2.9-6.2 6.6v6.5c0 4.2 2.7 7.9 6.2 7.9s6.2-3.7 6.2-7.9v-6.5C22.2 7.9 19.5 5 16 5Z"
                fill="#FFFFFF"
                stroke="#1B2A4A"
                strokeWidth="2.8"
              />
              <path d="M13 12c0-1.9 1.3-3.4 3-3.4" stroke="#E86F5C" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <h1 className={styles.brandTitle}>CuticleDocklet</h1>
            <p className={styles.brandSub}>cLaws &amp; Order Nail Studio</p>
          </div>
        </div>

        <div className={styles.topActions}>
          <MockModeBanner />
          <Link to="/design-system" className={`${styles.designSystemLink} tactile-press`}>
            <Palette size={14} aria-hidden="true" />
            Design System
          </Link>
        </div>
      </header>

      {/* DESKTOP & TABLET ILLUSTRATED ROOM */}
      <main className={styles.roomStage} aria-label="Centralized Illustrated Nail Studio">
        <section className={styles.wallZone} aria-label="Studio wall navigation">
          <p className={styles.wallHint}>Select any studio object to enter its workspace</p>
          <div className={styles.wallObjects}>
            {wallModules.map((mod, index) => {
              const badge = getModuleBadge(mod.id, counts);
              return (
                <motion.div
                  key={mod.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
                >
                  <Link
                    to={mod.route}
                    className={`${styles.studioObject} ${styles.wallObjectCard}`}
                    style={{ '--object-accent': mod.accentVar } as CSSProperties}
                    aria-label={`Open ${mod.label} — ${mod.materialIdentity}`}
                  >
                    <StudioObjectArtwork moduleId={mod.id} className={styles.objectArtwork} />
                    <span className={styles.objectLabelRow}>
                      <span className={styles.objectLabel}>{mod.label}</span>
                      {badge ? (
                        <span
                          className={`${styles.objectCount} ${badge.alert ? styles.objectCountAlert : ''}`}
                        >
                          {badge.text}
                        </span>
                      ) : null}
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        <section className={styles.deskZone} aria-label="Studio table navigation">
          <StudioPlantProp className={styles.propPlant} />
          <UvNailLampProp className={styles.propLamp} />

          <div className={styles.deskObjects}>
            {tableModules.map((mod, index) => {
              const badge = getModuleBadge(mod.id, counts);
              return (
                <motion.div
                  key={mod.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.28,
                    delay: 0.1 + index * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
                >
                  <Link
                    to={mod.route}
                    className={styles.studioObject}
                    style={{ '--object-accent': mod.accentVar } as CSSProperties}
                    aria-label={`Open ${mod.label} — ${mod.materialIdentity}`}
                  >
                    <StudioObjectArtwork
                      moduleId={mod.id}
                      className={`${styles.objectArtwork} ${styles.tableArtwork}`}
                    />
                    <span className={styles.objectLabelRow}>
                      <span className={styles.objectLabel}>{mod.label}</span>
                      {badge ? (
                        <span
                          className={`${styles.objectCount} ${badge.alert ? styles.objectCountAlert : ''}`}
                        >
                          {badge.text}
                        </span>
                      ) : null}
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>
      </main>

      {/* MOBILE BLISTER-PACK STATIONERY STUDIO KIT (< 640px) */}
      <main className={`${styles.mobileKit} surface-dot-ivory`} aria-label="Mobile Studio Kit">
        <div className={styles.hangTag}>
          <div className={styles.hangSlot} aria-hidden="true" />
          <h2 className={styles.hangTitle}>Studio Desk Kit</h2>
          <p className={styles.hangSub}>Tap any object to open its workspace</p>
        </div>

        {/* Hero full-width Home Corkboard card */}
        {(() => {
          const homeBadge = getModuleBadge(homeModule.id, counts);
          return (
            <Link
              to={homeModule.route}
              className={`${styles.blisterHero} tactile-press`}
              aria-label={`Open ${homeModule.label} — ${homeModule.materialIdentity}`}
            >
              <StudioObjectArtwork moduleId="home" className={styles.blisterHeroArt} />
              <div className={styles.blisterHeroText}>
                <span className={styles.blisterCardLabel}>{homeModule.label}</span>
                <span className={styles.brandSub}>{homeModule.materialIdentity}</span>
                {homeBadge ? <span className={styles.objectCount}>{homeBadge.text}</span> : null}
              </div>
            </Link>
          );
        })()}

        {/* 2-Column Collectible Blister-Pack Module Cards */}
        <div className={styles.blisterGrid}>
          {mobileGridModules.map((mod) => {
            const badge = getModuleBadge(mod.id, counts);
            return (
              <Link
                key={mod.id}
                to={mod.route}
                className={`${styles.blisterCard} tactile-press`}
                style={{ '--object-soft': mod.softVar } as CSSProperties}
                aria-label={`Open ${mod.label} — ${mod.materialIdentity}`}
              >
                <div className={styles.blisterBubble}>
                  <StudioObjectArtwork moduleId={mod.id} className={styles.blisterCardArt} />
                </div>
                <span className={styles.blisterCardLabel}>{mod.label}</span>
                {badge ? (
                  <span
                    className={`${styles.objectCount} ${badge.alert ? styles.objectCountAlert : ''}`}
                  >
                    {badge.text}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
