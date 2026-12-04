import { useState, type FormEvent } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { Plus, Search, Trash2 } from 'lucide-react';
import { StudioModal } from '../../components/ui/StudioModal';
import { useStore, type ServiceRow } from '../../context/StoreContext';
import styles from './ServicesPhase2.module.css';

const ICON_BADGES = [
  { name: 'stars', color: '#111111', bg: '#F7F7F7' },
  { name: 'brush', color: '#111111', bg: '#FFFFFF' },
  { name: 'bulb', color: '#111111', bg: '#F7F7F7' },
  { name: 'eraser', color: '#111111', bg: '#FFFFFF' },
];

export function ServicesPhase2() {
  const { services, addService, updateService, deleteService } = useStore();
  const [selectedId, setSelectedId] = useState<number>(services[0]?.ServiceID ?? 1);
  const [hairComboMode, setHairComboMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceRow | null>(null);
  const [confirmDeleteSvc, setConfirmDeleteSvc] = useState<ServiceRow | null>(null);
  const [serviceName, setServiceName] = useState('');
  const [price, setPrice] = useState('350');
  const [durationHours, setDurationHours] = useState('2.0');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const selectedService = services.find((s) => s.ServiceID === selectedId) ?? services[0];
  const displayPrice = selectedService
    ? hairComboMode && selectedService.ServiceName.toLowerCase() !== 'removal'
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const res = editing
        ? await updateService({
            ServiceID: editing.ServiceID,
            ServiceName: serviceName,
            Price: Number(price),
            DurationHours: Number(durationHours),
          })
        : await addService({
            ServiceName: serviceName,
            Price: Number(price),
            DurationHours: Number(durationHours),
          });
      if (!res.ok) {
        setFormError(res.error ?? 'Could not save service.');
        return;
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, color: '#3F3F46', fontWeight: 600 }}>
            {services.length} Studio Services
          </span>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 999,
              border: '1.5px solid #111111',
              backgroundColor: '#FFFFFF',
            }}
          >
            <Search size={14} strokeWidth={1.6} color="#111111" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services..."
              aria-label="Search services"
              style={{
                border: 0,
                outline: 'none',
                background: 'transparent',
                fontSize: 12.5,
                color: '#111111',
                width: 160,
              }}
            />
          </label>
        </div>
        <button type="button" className={styles.embossBtn} onClick={openAdd}>
          <Plus size={15} strokeWidth={2} /> Add Service
        </button>
      </div>

      {/* Top Interactive Notched-Ticket Rate Pass Card */}
      <section className={styles.passCard}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div className={styles.passSwitchTrack} style={{ flex: 1 }}>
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
              Hair Combo (₱300)
            </button>
          </div>
          <span style={{ color: '#FFFFFF', opacity: 0.92, display: 'inline-flex', alignItems: 'center' }} aria-hidden="true">
            <DoodleIcon name="sparkle-heart" size={26} boilId="boil" />
          </span>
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

      {/* Modern Service Collection Grid */}
      <div style={{ gridColumn: '1 / -1' }}>
        <section className={styles.ropeSection}>
          <div className={styles.notesGrid}>
            {services
              .filter((s) =>
                s.ServiceName.toLowerCase().includes(searchQuery.trim().toLowerCase())
              )
              .map((s, idx) => {
                const badge = ICON_BADGES[idx % ICON_BADGES.length];
                const isSelected = selectedService?.ServiceID === s.ServiceID;

                return (
                  <div
                    key={s.ServiceID}
                    className={`${styles.stickyNote} ${isSelected ? styles.menuCardSelected : ''}`}
                    onClick={() => setSelectedId(s.ServiceID)}
                  >
                    <div className={styles.menuTop}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span
                          className={styles.iconSquircle}
                          style={{ backgroundColor: badge.bg, color: badge.color, border: '1px solid #E4E7EC' }}
                        >
                          <DoodleIcon name={badge.name} size={20} boilId="boil" />
                        </span>
                        <div>
                          <div className={styles.serviceTitle}>{s.ServiceName}</div>
                          <div className="tabular" style={{ fontSize: 11.5, color: '#667085' }}>
                            {s.DurationHours}h avg set
                          </div>
                        </div>
                      </div>

                      <span className={styles.bigPrice}>₱{s.Price}</span>
                    </div>

                    <div className={styles.menuFooter}>
                      <span className="tabular" style={{ fontSize: 11.5, fontWeight: 600, color: '#475467' }}>
                        {s.ServiceName.toLowerCase() === 'removal' ? 'Standard: ₱150' : 'Hair Combo: ₱300'}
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
        </section>
      </div>

      {/* Modern Service Summary Card for Selected Service */}
      {selectedService ? (
        <section className={styles.receiptCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src="/monoline/carlyn-owner.svg"
                alt="cLaws & Order Service Receipt"
                style={{ width: 44, height: 44, objectFit: 'contain' }}
              />
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#52525B' }}>
                  Service Receipt • cLaws &amp; Order
                </div>
                <div style={{ fontSize: 17, fontWeight: 700, color: '#111111' }}>
                  {selectedService.ServiceName}
                </div>
              </div>
            </div>

            <div className="tabular" style={{ display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: 13 }}>
              <div>
                <span style={{ color: '#52525B' }}>Standard: </span>
                <strong>₱{selectedService.Price.toLocaleString()}</strong>
              </div>
              <div>
                <span style={{ color: '#52525B' }}>Hair Combo: </span>
                <strong>
                  {selectedService.ServiceName.toLowerCase() === 'removal' ? '₱150 (Standard)' : '₱300'}
                </strong>
              </div>
              <div>
                <span style={{ color: '#52525B' }}>Duration + Prep: </span>
                <strong>{selectedService.DurationHours}h + 30m</strong>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className={styles.embossBtn}
                onClick={() => openEdit(selectedService)}
              >
                Edit
              </button>
              <button
                type="button"
                className={styles.trashBtn}
                onClick={() => setConfirmDeleteSvc(selectedService)}
                aria-label={`Delete ${selectedService.ServiceName}`}
                title="Delete Service"
              >
                <Trash2 size={15} strokeWidth={2} />
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {/* Add / Edit Service Modal */}
      <StudioModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.ServiceName}` : 'Add Service'}
        subtitle="Set base price and appointment duration"
        maxWidth={440}
        onSubmit={handleSubmit}
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              style={{
                height: 40,
                padding: '0 16px',
                borderRadius: 999,
                border: '1px solid #E4E7EC',
                backgroundColor: '#FFFFFF',
                color: '#0B101B',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className={styles.embossBtn}
              style={{ justifyContent: 'center', height: 40, opacity: saving ? 0.65 : 1 }}
            >
              {saving ? 'Saving…' : editing ? 'Update Service' : 'Save Service'}
            </button>
          </>
        }
      >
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
      </StudioModal>

      {/* Confirm Delete Service */}
      <StudioModal
        open={Boolean(confirmDeleteSvc)}
        onClose={() => setConfirmDeleteSvc(null)}
        title="Delete Service?"
        subtitle="Services linked to existing appointments cannot be removed."
        maxWidth={400}
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfirmDeleteSvc(null)}
              style={{
                height: 38,
                padding: '0 16px',
                borderRadius: 999,
                border: '1px solid #E4E7EC',
                backgroundColor: '#FFFFFF',
                color: '#0B101B',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!confirmDeleteSvc) return;
                await deleteService(confirmDeleteSvc.ServiceID);
                setConfirmDeleteSvc(null);
              }}
              style={{
                height: 38,
                padding: '0 16px',
                borderRadius: 999,
                border: 0,
                backgroundColor: '#E5484D',
                color: '#FFFFFF',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Confirm Delete
            </button>
          </>
        }
      >
        <p style={{ fontSize: 13, color: '#52525B', margin: 0 }}>
          Remove <strong>{confirmDeleteSvc?.ServiceName}</strong> from the service catalogue?
        </p>
      </StudioModal>
    </div>
  );
}
