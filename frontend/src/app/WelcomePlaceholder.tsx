import { motion } from 'motion/react';
import { CheckCircle2, Layers, MapPin, Server } from 'lucide-react';
import styles from './WelcomePlaceholder.module.css';

export function WelcomePlaceholder() {
  const dataSource = import.meta.env.VITE_DATA_SOURCE ?? 'mock';
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? '/api';

  return (
    <main className={styles.stage}>
      <motion.article
        className={styles.folio}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className={styles.folioBody}>
          <header className={styles.headerRow}>
            <div className={styles.brandBlock}>
              <div className={styles.emblem} aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
                  <path
                    d="M16 5.5c-3.5 0-6.2 2.9-6.2 6.6v6.5c0 4.2 2.7 7.9 6.2 7.9s6.2-3.7 6.2-7.9v-6.5c0-3.7-2.7-6.6-6.2-6.6Z"
                    fill="#e8b4a6"
                  />
                  <path
                    d="M13 12.6c0-2 1.3-3.6 3-3.6"
                    stroke="#fdfaf4"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div>
                <p className={styles.eyebrow}>Internal Studio Workspace</p>
                <h1 className={styles.title}>CuticleDocklet</h1>
                <p className={styles.studioName}>cLaws &amp; Order Nail Studio</p>
              </div>
            </div>

            <span className={styles.phaseBadge}>
              <CheckCircle2 size={14} aria-hidden="true" />
              Phase 3A Ready
            </span>
          </header>

          <hr className={styles.divider} />

          <p className={styles.description}>
            The React, TypeScript, and Vite frontend foundation is initialized and running locally.
            This temporary studio sheet confirms styling tokens, responsive layout behavior, Motion
            transitions, and safe environment configuration before the Illustrated Studio entrance
            and seven operational modules are built.
          </p>

          <section className={styles.metaStrip} aria-label="Frontend environment configuration">
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>
                <Layers size={13} aria-hidden="true" />
                Data Source
              </span>
              <span className={styles.metaValue}>{dataSource}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>
                <Server size={13} aria-hidden="true" />
                API Base Path
              </span>
              <span className={styles.metaValue}>{apiBaseUrl}</span>
            </div>
          </section>

          <footer className={styles.footerNote}>
            <span className={styles.footerLocation}>
              <MapPin size={14} aria-hidden="true" />
              Tibanga, Iligan City &middot; Solo-Run Studio System
            </span>
            <span>Temporary initialization placeholder</span>
          </footer>
        </div>
      </motion.article>
    </main>
  );
}
