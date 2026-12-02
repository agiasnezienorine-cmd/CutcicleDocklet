import { useState } from 'react';
import { StudioObjectArtwork } from '../assets/studio/StudioObjects';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { StateFeedback } from '../components/ui/StateFeedback';
import { STUDIO_MODULES } from '../studio/studioModules';
import styles from './DesignSystemPage.module.css';

const SWATCHES = [
  { name: 'Navy Ink', hex: '#1B2A4A', bg: 'var(--color-ink)' },
  { name: 'Studio Grid', hex: '#FAF8F4', bg: 'var(--color-grid-bg)' },
  { name: 'Wall Ivory', hex: '#F7F1E5', bg: 'var(--color-wall)' },
  { name: 'Maple Desk', hex: '#EAD9C5', bg: 'var(--color-desk)' },
  { name: 'Warm Cork', hex: '#D6A570', bg: 'var(--color-cork)' },
  { name: 'Cutting Mat', hex: '#2E7D63', bg: 'var(--color-cutting-mat)' },
  { name: 'Coral CTA', hex: '#E86F5C', bg: 'var(--color-coral)' },
  { name: 'Blush Rose', hex: '#F2A7B3', bg: 'var(--color-blush)' },
  { name: 'Buttercream', hex: '#FCE28B', bg: 'var(--color-butter)' },
  { name: 'Sky Blue', hex: '#9ED0EE', bg: 'var(--color-sky)' },
  { name: 'Lilac Folder', hex: '#CFC0EC', bg: 'var(--color-lilac)' },
  { name: 'Mint Tag', hex: '#A9DFBF', bg: 'var(--color-mint)' },
];

export function DesignSystemPage() {
  const [sampleName, setSampleName] = useState('Mia Santos');

  return (
    <div className={styles.page}>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Color Palette &amp; Navy Ink Outlines</h2>
        <div className={styles.swatchGrid}>
          {SWATCHES.map((swatch) => (
            <div key={swatch.name} className={styles.swatch}>
              <div className={styles.swatchColor} style={{ backgroundColor: swatch.bg }} />
              <div className={styles.swatchMeta}>
                <span className={styles.swatchName}>{swatch.name}</span>
                <span className={styles.swatchHex}>{swatch.hex}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Typography Hierarchy</h2>
        <h1>Fraunces Display — CuticleDocklet Studio</h1>
        <h2>Section Heading — cLaws &amp; Order Nail Studio</h2>
        <p>
          Plus Jakarta Sans Body — Handcrafted flat-vector stationery clarity designed for fast
          daily studio operations on phone, tablet, and laptop browsers.
        </p>
        <p className="mono">JetBrains Mono — ₱350.00 · 10:00 AM–1:00 PM · 30 min prep · Qty: 1/2</p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Physical Material Surfaces</h2>
        <div className={styles.materialsGrid}>
          <div className={`${styles.materialTile} surface-cork`}>
            <span className={styles.materialCaption}>Corkboard (Home)</span>
          </div>
          <div className={`${styles.materialTile} surface-cutting-mat`}>
            <span className={styles.materialCaption}>Green Cutting Mat (Clients)</span>
          </div>
          <div className={`${styles.materialTile} surface-lined-paper`}>
            <span className={styles.materialCaption}>Lined Paper (Bookings)</span>
          </div>
          <div className={`${styles.materialTile} surface-sticky`}>
            <span className={styles.materialCaption}>Sticky Note (Tasks)</span>
          </div>
          <div className={`${styles.materialTile} surface-receipt`}>
            <span className={styles.materialCaption}>Serrated Receipt (Payments)</span>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Buttons, Status Pills &amp; Form Inputs</h2>
        <div className={styles.row}>
          <Button variant="primary">+ New Booking</Button>
          <Button variant="secondary">Edit Record</Button>
          <Button variant="soft">Record Payment</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="primary" disabled>
            Disabled
          </Button>
        </div>

        <div className={styles.row}>
          <Badge tone="sky">Booked</Badge>
          <Badge tone="mint">Completed</Badge>
          <Badge tone="muted">Cancelled</Badge>
          <Badge tone="coral">No-show</Badge>
          <Badge tone="butter">Low Stock</Badge>
          <Badge tone="blush">With Hair Service (₱300)</Badge>
          <Badge tone="lilac">GCash</Badge>
        </div>

        <div className={styles.inputsGrid}>
          <Input
            label="Customer Full Name"
            value={sampleName}
            onChange={(e) => setSampleName(e.target.value)}
            placeholder="e.g., Mia Santos"
          />
          <Input
            label="Required Validation Example"
            defaultValue=""
            placeholder="Select at least one service"
            error="At least one nail service is required (BR6)."
          />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Modular SVG Studio Objects (7 Interactive Assets)</h2>
        <div className={styles.objectsGrid}>
          {STUDIO_MODULES.map((mod) => (
            <div key={mod.id} className={styles.objectTile}>
              <StudioObjectArtwork moduleId={mod.id} className={styles.objectTileSvg} />
              <strong>{mod.label}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Standard Feedback State Preview</h2>
        <StateFeedback
          kind="empty"
          title="No appointments scheduled for this date"
          description="Use + New Booking to plot a client session. Cancelled and No-show appointments do not block the 30-minute preparation interval."
        />
      </section>
    </div>
  );
}
