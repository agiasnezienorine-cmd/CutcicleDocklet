import { useState, type FormEvent } from 'react';
import { Eraser, Layers, Palette, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { useStore, type ServiceRow } from '../../context/StoreContext';
import styles from './ServicesPhase2.module.css';

const ICON_BADGES = [
  { Icon: Sparkles, color: '#F97316', bg: 'rgba(249, 115, 22, 0.14)' },
  { Icon: Palette, color: '#6366F1', bg: 'rgba(99, 102, 241, 0.14)' },
  { Icon: Layers, color: '#10B981', bg: 'rgba(16, 185, 129, 0.14)' },
  { Icon: Eraser, color: '#F43F5E', bg: 'rgba(244, 63, 94, 0.14)' },
];

export function ServicesPhase2() {
  const { services, addService, updateService, deleteService } = useStore();
  const [selectedId, setSelectedId] = useState<number>(services[0]?.ServiceID ?? 1);
  const [hairComboMode, setHairComboMode] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceRow | null>(null);
  const [serviceName, setServiceName] = useState('');
  const [price, setPrice] = useState('350');
  const [durationHours, setDurationHours] = useState('2.0');
  const [formError, setFormError] = useState('');

  const selectedService = services.find((s) => s.ServiceID === selectedId) ?? services[0];
  const displayPrice = selectedService
    ? hairComboMode
      ? 300
      : selectedService.Price
    : 350;
  const totalWithPrep = (selectedService?.DurationHours ?? 2) + 0.5;

  const openAdd = () => {
    setEditing(null);
    setServiceName('');
    setPrice('350');
    setDurationHours('2.0');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (s: ServiceRow) => {
    setEditing(s);
    setServiceName(s.ServiceName);
    setPrice(String(s.Price));
    setDurationHours(String(s.DurationHours));
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = editing
      ? updateService({
          ServiceID: editing.ServiceID,
          ServiceName: serviceName,
          Price: Number(price),
          DurationHours: Number(durationHours),
        })
      : addService({
          ServiceName: serviceName,
          Price: Number(price),
          DurationHours: Number(durationHours),
        });
    if (!res.ok) {
      setFormError(res.error ?? 'Could not save service.');
      return;
    }
    setModalOpen(false);
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <span style={{ fontSize: 13, color: '#667085', fontWeight: 500 }}>
          {services.length} Studio Services • BR1–BR4
        </span>
        <button type="button" className={styles.embossBtn} onClick={openAdd}>
          <Plus size={15} strokeWidth={2} /> Add Service
        </button>
      </div>

      {/* Top Interactive Rate Pass Card (21212.jpg) */}
      <section className={styles.passCard}>
        <div className={styles.passSwitchTrack}>
          <button
            type="button"
            className={`${styles.passSwitchBtn} ${!hairComboMode ? styles.passSwitchActive : ''}`}
            onClick={() => setHairComboMode(false)}
          >
            Standard Rate
          </button>
          <button
            type="button"
            className={`${styles.passSwitchBtn} ${hairComboMode ? styles.passSwitchActive : ''}`}
            onClick={() => setHairComboMode(true)}
          >
            Hair Combo (₱300 — BR4)
          </button>
        </div>

        <div className={styles.timelineRow}>
          <span className={styles.timelineLabel}>Prep 30m</span>
          <div className={styles.timelineTrack}>
            <span className={styles.mintDurationPill}>{totalWithPrep}h total</span>
          </div>
          <span className={styles.timelineLabel}>
            Service {selectedService?.DurationHours ?? 2}h
          </span>
        </div>

        <div className={styles.recessedStrip}>
          <div className={styles.stripCell}>
            <span className={styles.stripLabel}>Category</span>
            <span className={styles.stripVal}>{selectedService?.ServiceName ?? 'Nail Set'}</span>
          </div>
          <div className={styles.stripCell}>
            <span className={styles.stripLabel}>Unit Price (₱)</span>
            <span className={styles.stripVal}>₱{displayPrice.toLocaleString()}</span>
          </div>
          <div className={styles.stripCell}>
            <span className={styles.stripLabel}>Avg Duration</span>
            <span className={styles.stripVal}>{selectedService?.DurationHours ?? 2} hrs</span>
          </div>
        </div>
      </section>

      {/* Service Menu Cards (21211.jpg) */}
      <div className={styles.menuGrid}>
        {services.map((s, idx) => {
          const badge = ICON_BADGES[idx % ICON_BADGES.length];
          const Icon = badge.Icon;
          const isSelected = selectedService?.ServiceID === s.ServiceID;

          return (
            <div
              key={s.ServiceID}
              className={`${styles.menuCard} ${isSelected ? styles.menuCardSelected : ''}`}
              onClick={() => setSelectedId(s.ServiceID)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setSelectedId(s.ServiceID);
              }}
            >
              <div className={styles.menuTop}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    className={styles.iconSquircle}
                    style={{ backgroundColor: badge.bg, color: badge.color }}
                  >
                    <Icon size={20} strokeWidth={2} />
                  </span>
                  <div>
                    <div className={styles.serviceTitle}>{s.ServiceName}</div>
                    <div className="tabular" style={{ fontSize: 12, color: '#667085' }}>
                      {s.DurationHours}h avg set
                    </div>
                  </div>
                </div>

                <span className={styles.bigPrice}>₱{s.Price}</span>
              </div>

              <div className={styles.menuFooter}>
                <span className="tabular" style={{ fontSize: 12, fontWeight: 600, color: '#667085' }}>
                  Hair Promo: ₱300
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    className={styles.embossBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      openEdit(s);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={styles.trashBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteService(s.ServiceID);
                    }}
                    aria-label={`Delete ${s.ServiceName}`}
                    title="Delete Service"
                  >
                    <Trash2 size={15} strokeWidth={2} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Service Modal */}
      {modalOpen ? (
        <div className={styles.backdrop} onClick={() => setModalOpen(false)}>
          <form
            className={styles.modalCard}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
          >
            <div className={styles.headerRow}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>
                {editing ? `Edit ${editing.ServiceName}` : 'Add Service'}
              </h2>
              <button
                type="button"
                className={styles.trashBtn}
                style={{ backgroundColor: '#FFFFFF', borderColor: '#EAECF0', color: '#0B101B' }}
                onClick={() => setModalOpen(false)}
                aria-label="Close"
              >
                <X size={14} />
              </button>
            </div>
            <label className={styles.field}>
              Service Name *
              <input
                className={styles.input}
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                required
              />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label className={styles.field}>
                Price (₱)
                <input
                  type="number"
                  min="1"
                  className={styles.input}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </label>
              <label className={styles.field}>
                Duration (hrs)
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  className={styles.input}
                  value={durationHours}
                  onChange={(e) => setDurationHours(e.target.value)}
                  required
                />
              </label>
            </div>
            {formError ? <div className={styles.errorBanner}>{formError}</div> : null}
            <button type="submit" className={styles.embossBtn} style={{ justifyContent: 'center', height: 40 }}>
              {editing ? 'Update Service' : 'Save Service'}
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
