import { Badge } from '../components/ui/Badge';
import { APP_CONFIG } from '../services/api/config';

export function SettingsPlaceholder() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', maxWidth: 820 }}>
      <section className="surface-paper" style={{ padding: 'var(--space-5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
          <h2>Frontend Integration Diagnostics</h2>
          <Badge tone={APP_CONFIG.dataSource === 'mock' ? 'butter' : 'mint'}>
            VITE_DATA_SOURCE={APP_CONFIG.dataSource}
          </Badge>
        </div>
        <p style={{ color: 'var(--color-ink-secondary)', marginBottom: '0.75rem' }}>
          API Base URL configured for browser requests: <code className="mono">{APP_CONFIG.apiBaseUrl}</code>
        </p>
        <p style={{ fontSize: '0.86rem', color: 'var(--color-ink-muted)' }}>
          Owner authentication (BR19) remains a neutral boundary until backend groupmates confirm the
          single Flask authentication mechanism.
        </p>
      </section>

      <section className="surface-paper" style={{ padding: 'var(--space-5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
          <h2>Yearly Record Refresh &amp; Backup (BR20 — Informational)</h2>
          <Badge tone="muted">Backend / Database Owned</Badge>
        </div>
        <p style={{ color: 'var(--color-ink-secondary)', marginBottom: '0.75rem' }}>
          Per Business Rule BR20, yearly exports include appointments (with booked services),
          payments, refunds, purchases (with items), and supply usage, which the owner may delete
          after exporting while retaining customer, service, supplier, and supply records.
        </p>
        <p style={{ fontSize: '0.86rem', color: 'var(--color-ink-muted)' }}>
          Backup generation and yearly database cleanup are strictly backend and database
          responsibilities. This notice stays informational until the backend team confirms the
          server-side workflow.
        </p>
      </section>
    </div>
  );
}
