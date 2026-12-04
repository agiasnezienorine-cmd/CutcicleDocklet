import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { EmbossedNeedleGauge } from '../../components/IosKit';
import { StudioModal } from '../../components/ui/StudioModal';
import { SupplyAdherenceCard } from '../../components/StudioCharts';
import { useStore, type SupplyRow } from '../../context/StoreContext';
import styles from './SuppliesPhase2.module.css';

type StationZone = 'All' | 'Prep' | 'Gel' | 'Tips' | 'Archive';
type ActionMode = 'purchase' | 'usage';

function classifyZone(supply: SupplyRow): Exclude<StationZone, 'All'> {
  if (!supply.IsActive) return 'Archive';
  const n = supply.SupplyName.toLowerCase();
  if (n.includes('acetone') || n.includes('wipe') || n.includes('alcohol')) return 'Prep';
  if (n.includes('tip') || n.includes('nail') || n.includes('extension')) return 'Tips';
  return 'Gel';
}

export function SuppliesPhase2() {
  const {
    supplies,
    suppliers,
    addSupply,
    toggleSupplyActive,
    deleteSupply,
    logPurchase,
    logSupplyUsage,
  } = useStore();

  const [activeZone, setActiveZone] = useState<StationZone>('All');
  const [selectedId, setSelectedId] = useState<number>(supplies[0]?.SupplyID ?? 1);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const [mobileZoneSelected, setMobileZoneSelected] = useState(false);
  const suppliesCardRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const selectZone = (z: StationZone) => {
    setActiveZone(z);
    if (isMobile) {
      setMobileZoneSelected(true);
      window.setTimeout(() => {
        suppliesCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 90);
    }
  };
  const [actionMode, setActionMode] = useState<ActionMode>('purchase');

  // Inline Right-Panel Purchase / Usage Form
  const [supplierId, setSupplierId] = useState<number>(suppliers[0]?.SupplierID ?? 1);
  const [qty, setQty] = useState(2);
  const [unitCost, setUnitCost] = useState('150');
  const [reason, setReason] = useState('');
  const [actionDate, setActionDate] = useState('2026-12-02');
  const [formError, setFormError] = useState('');
  const [shakePanel, setShakePanel] = useState(false);

  // Add Supply Modal
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newReorder, setNewReorder] = useState('2');
  const [savingAction, setSavingAction] = useState(false);
  const [savingSupply, setSavingSupply] = useState(false);
  const [confirmDeleteSupply, setConfirmDeleteSupply] = useState<SupplyRow | null>(null);

  const zoneSupplies = useMemo(() => {
    if (activeZone === 'All') return supplies;
    return supplies.filter((s) => classifyZone(s) === activeZone);
  }, [supplies, activeZone]);

  const selectedSupply =
    supplies.find((s) => s.SupplyID === selectedId) ?? zoneSupplies[0] ?? supplies[0];

  const zoneHasLow = (zone: Exclude<StationZone, 'All'>) =>
    supplies.some(
      (s) => classifyZone(s) === zone && s.IsActive && s.Quantity <= s.ReorderLevel
    );

  const handleConfirmAction = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedSupply || savingAction) return;
    setSavingAction(true);
    try {
      const res =
        actionMode === 'purchase'
          ? await logPurchase({
              SupplierID: supplierId,
              PurchaseDate: actionDate,
              SupplyID: selectedSupply.SupplyID,
              Quantity: qty,
              UnitCost: Number(unitCost),
            })
          : await logSupplyUsage({
              SupplyID: selectedSupply.SupplyID,
              UsageDate: actionDate,
              QuantityUsed: qty,
              Reason: reason,
            });
      if (!res.ok) {
        setFormError(res.error ?? 'Operation blocked by inventory rule.');
        setShakePanel(true);
        setTimeout(() => setShakePanel(false), 260);
        return;
      }
      setFormError('');
      setReason('');
    } finally {
      setSavingAction(false);
    }
  };

  const handleAddSupply = async (e: FormEvent) => {
    e.preventDefault();
    if (savingSupply) return;
    setSavingSupply(true);
    try {
      const res = await addSupply({
        SupplyName: newName,
        Brand: newBrand,
        ReorderLevel: Number(newReorder),
      });
      if (res.ok) {
        setNewName('');
        setNewBrand('');
        setAddOpen(false);
      }
    } finally {
      setSavingSupply(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <header className={styles.headerRow}>
        <h1 className={styles.pageTitle}>Supplies Workstation</h1>
        <div className={styles.headerActions}>
          <button type="button" className={styles.primaryBtn} onClick={() => setAddOpen(true)}>
            <Plus size={15} strokeWidth={1.75} /> New Supply
          </button>
        </div>
      </header>

      <SupplyAdherenceCard
        supplies={supplies.map((s) => ({
          id: s.SupplyID,
          name: s.SupplyName,
          isActive: s.IsActive,
          isLow: s.IsActive && s.Quantity <= s.ReorderLevel,
        }))}
      />

      {/* 3-Column Interactive Spatial Layout */}
      <div className={styles.spatialGrid} data-mobile-detail={mobileDetailOpen ? 'open' : 'list'}>
        {/* Left Column: Supply List */}
        <aside ref={suppliesCardRef} className={styles.panelCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <h2 className={styles.panelTitle}>Studio Supplies</h2>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              {supplies.some((s) => s.IsActive && s.Quantity <= s.ReorderLevel) ? (
                <span
                  className="tabular"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: '#F4F4F5',
                    border: '1px solid #111111',
                    color: '#111111',
                  }}
                  title="Low Stock Alert"
                >
                  <DoodleIcon name="warning" size={14} boilId="boil" />
                  Low Stock
                </span>
              ) : null}
              <span className="tabular" style={{ fontSize: 11.5, color: '#667085' }}>
                {isMobile && !mobileZoneSelected ? 'Zone required' : `${zoneSupplies.length} items`}
              </span>
            </div>
          </div>

          {isMobile && !mobileZoneSelected ? (
            <div className={styles.mobileZonePrompt}>
              Select a zone to view supplies.
            </div>
          ) : (
            <motion.div
              key={isMobile ? activeZone : 'desktop-list'}
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={styles.supplyList}
            >
              {zoneSupplies.map((s) => {
                const isSelected = selectedSupply?.SupplyID === s.SupplyID;
                const isLow = s.IsActive && s.Quantity <= s.ReorderLevel;
                return (
                  <button
                    key={s.SupplyID}
                    type="button"
                    className={`${styles.supplyItem} ${isSelected ? styles.supplyItemSelected : ''}`}
                    onClick={() => {
                      setSelectedId(s.SupplyID);
                      setFormError('');
                      setMobileDetailOpen(true);
                    }}
                  >
                    <div className={styles.supplyItemTop}>
                      <span>{s.SupplyName}</span>
                      <span className="tabular" style={{ color: isLow ? '#F43F5E' : 'inherit' }}>
                        {s.Quantity}
                      </span>
                    </div>
                    <div className={styles.supplyItemMeta}>
                      {s.Brand || 'Studio'} • Min {s.ReorderLevel} • {s.IsActive ? 'Active' : 'Inactive'}
                    </div>
                  </button>
                );
              })}
            </motion.div>
          )}
        </aside>

        {/* Center Column: Interactive Nail Studio Workstation Schematic */}
        <section className={styles.schematicCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: '#111111', display: 'inline-flex' }} aria-hidden="true">
                <DoodleIcon name="cube" size={20} boilId="boil" />
              </span>
              <h2 className={styles.panelTitle}>Nail Table Zone Map</h2>
            </div>
            <div className={styles.zoneChips}>
              {(['All', 'Prep', 'Gel', 'Tips', 'Archive'] as StationZone[]).map((z) => {
                const chipActive = (!isMobile || mobileZoneSelected) && activeZone === z;
                return (
                  <button
                    key={z}
                    type="button"
                    className={`${styles.zoneChip} ${chipActive ? styles.zoneChipActive : ''}`}
                    onClick={() => selectZone(z)}
                  >
                    {z}
                  </button>
                );
              })}
            </div>
          </div>

          <svg viewBox="0 0 460 335" width="100%" height="290" role="img" aria-label="Nail Studio Workstation Schematic">
            <defs>
              <pattern id="zoneHatch" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
                <rect width="8" height="8" fill="#F8FAFC" />
                <line x1="0" y1="0" x2="0" y2="8" stroke="#E2E8F0" strokeWidth="2" />
              </pattern>
              <linearGradient id="zoneActiveGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1E1B4B" />
                <stop offset="55%" stopColor="#0B101B" />
                <stop offset="100%" stopColor="#4C1D95" />
              </linearGradient>
            </defs>

            {/* Outer Nail Table Silhouette */}
            <rect x="20" y="16" width="420" height="328" rx="34" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />

            {/* Zone 1: Prep & Sanitation */}
            <g
              onClick={() => selectZone('Prep')}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x="40"
                y="36"
                width="180"
                height="130"
                rx="18"
                fill={activeZone === 'Prep' ? 'url(#zoneActiveGrad)' : 'url(#zoneHatch)'}
                stroke={activeZone === 'Prep' ? '#7C3AED' : '#CBD5E1'}
                strokeWidth="1.5"
              />
              <text x="58" y="64" fontSize="13" fontWeight="700" fill={activeZone === 'Prep' ? '#FFFFFF' : '#0B101B'}>
                Prep &amp; Sanitation
              </text>
              <text x="58" y="84" fontSize="11" fill={activeZone === 'Prep' ? 'rgba(255,255,255,0.72)' : '#667085'}>
                Acetone, Wipes
              </text>
              {zoneHasLow('Prep') ? <circle cx="198" cy="56" r="5" fill="#E5484D" /> : null}
            </g>

            {/* Zone 2: Gel & Cat-Eye Rack */}
            <g
              onClick={() => selectZone('Gel')}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x="240"
                y="36"
                width="180"
                height="130"
                rx="18"
                fill={activeZone === 'Gel' ? 'url(#zoneActiveGrad)' : '#FFFFFF'}
                stroke={activeZone === 'Gel' ? '#7C3AED' : '#CBD5E1'}
                strokeWidth="1.5"
              />
              <text x="258" y="64" fontSize="13" fontWeight="700" fill={activeZone === 'Gel' ? '#FFFFFF' : '#0B101B'}>
                Gel &amp; Cat-Eye Rack
              </text>
              <text x="258" y="84" fontSize="11" fill={activeZone === 'Gel' ? 'rgba(255,255,255,0.72)' : '#667085'}>
                Bomd, Ur Sugar Coats
              </text>
              {zoneHasLow('Gel') ? <circle cx="398" cy="56" r="5" fill="#E5484D" /> : null}
            </g>

            {/* Zone 3: Tips & Extensions */}
            <g
              onClick={() => selectZone('Tips')}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x="40"
                y="186"
                width="180"
                height="134"
                rx="18"
                fill={activeZone === 'Tips' ? 'url(#zoneActiveGrad)' : '#FFFFFF'}
                stroke={activeZone === 'Tips' ? '#7C3AED' : '#CBD5E1'}
                strokeWidth="1.5"
              />
              <text x="58" y="214" fontSize="13" fontWeight="700" fill={activeZone === 'Tips' ? '#FFFFFF' : '#0B101B'}>
                Tips &amp; Extensions
              </text>
              <text x="58" y="234" fontSize="11" fill={activeZone === 'Tips' ? 'rgba(255,255,255,0.72)' : '#667085'}>
                Koskoe Almond Tips
              </text>
              {zoneHasLow('Tips') ? <circle cx="198" cy="206" r="5" fill="#E5484D" /> : null}
            </g>

            {/* Zone 4: Inactive / Archive */}
            <g
              onClick={() => selectZone('Archive')}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x="240"
                y="186"
                width="180"
                height="134"
                rx="18"
                fill={activeZone === 'Archive' ? 'url(#zoneActiveGrad)' : 'url(#zoneHatch)'}
                stroke={activeZone === 'Archive' ? '#7C3AED' : '#CBD5E1'}
                strokeWidth="1.5"
              />
              <text x="258" y="214" fontSize="13" fontWeight="700" fill={activeZone === 'Archive' ? '#FFFFFF' : '#0B101B'}>
                Inactive / Archive
              </text>
              <text x="258" y="234" fontSize="11" fill={activeZone === 'Archive' ? 'rgba(255,255,255,0.72)' : '#667085'}>
                Usable until 0
              </text>
            </g>
          </svg>
        </section>

        {/* Right Column: Zone & Item Action Panel */}
        <aside className={`${styles.panelCard} ${shakePanel ? styles.shake : ''}`}>
          <button
            type="button"
            className={styles.mobileBackBtn}
            onClick={() => setMobileDetailOpen(false)}
          >
            <ArrowLeft size={14} strokeWidth={2} />
            Supplies
          </button>
          {selectedSupply ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase' }}>
                    {classifyZone(selectedSupply)} Zone
                  </div>
                  <h2 className={styles.panelTitle}>{selectedSupply.SupplyName}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteSupply(selectedSupply)}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    border: '1px solid #FECACA',
                    backgroundColor: '#FEF2F2',
                    color: '#E5484D',
                    display: 'grid',
                    placeItems: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                  aria-label={`Delete ${selectedSupply.SupplyName}`}
                  title="Delete Supply"
                >
                  <Trash2 size={14} strokeWidth={2} />
                </button>
              </div>

              <EmbossedNeedleGauge
                value={selectedSupply.Quantity}
                max={Math.max(selectedSupply.ReorderLevel * 3, 10)}
                label={`${selectedSupply.SupplyName} stock`}
              />

              <div className={styles.iosToggleRow}>
                <span>Active Inventory</span>
                <button
                  type="button"
                  role="switch"
                  aria-label="Active Inventory"
                  aria-checked={selectedSupply.IsActive}
                  className={`${styles.iosSwitch} ${selectedSupply.IsActive ? styles.iosSwitchOn : ''}`}
                  onClick={() => toggleSupplyActive(selectedSupply.SupplyID)}
                >
                  <span className={styles.iosKnob} />
                </button>
              </div>

              <div className={styles.tabBar}>
                <button
                  type="button"
                  className={`${styles.tabBtn} ${actionMode === 'purchase' ? styles.tabBtnActive : ''}`}
                  onClick={() => {
                    setActionMode('purchase');
                    setFormError('');
                  }}
                >
                  Restock
                </button>
                <button
                  type="button"
                  className={`${styles.tabBtn} ${actionMode === 'usage' ? styles.tabBtnActive : ''}`}
                  onClick={() => {
                    setActionMode('usage');
                    setFormError('');
                  }}
                >
                  Use Stock
                </button>
              </div>

              <form onSubmit={handleConfirmAction} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label className={styles.field}>
                  Quantity: {qty}
                  <input
                    type="range"
                    min="1"
                    max="20"
                    className={styles.slider}
                    value={qty}
                    onChange={(e) => setQty(Number(e.target.value))}
                  />
                </label>

                {actionMode === 'purchase' ? (
                  <>
                    <label className={styles.field}>
                      Supplier (Shopee)
                      <select
                        className={styles.select}
                        value={supplierId}
                        onChange={(e) => setSupplierId(Number(e.target.value))}
                      >
                        {suppliers.map((sup) => (
                          <option key={sup.SupplierID} value={sup.SupplierID}>
                            {sup.SupplierName}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className={styles.field}>
                      Unit Cost (₱)
                      <input
                        type="number"
                        step="0.01"
                        className={styles.input}
                        value={unitCost}
                        onChange={(e) => setUnitCost(e.target.value)}
                        required
                      />
                    </label>
                  </>
                ) : (
                  <label className={styles.field}>
                    Reason *
                    <input
                      className={styles.input}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="e.g. Client set / spilled"
                    />
                  </label>
                )}

                <label className={styles.field}>
                  Date
                  <input
                    type="date"
                    className={styles.input}
                    value={actionDate}
                    onChange={(e) => setActionDate(e.target.value)}
                    required
                  />
                </label>

                {formError ? <div className={styles.errorBanner}>{formError}</div> : null}

                <button
                  type="submit"
                  disabled={savingAction}
                  className={styles.confirmGreenBtn}
                  style={{ opacity: savingAction ? 0.65 : 1 }}
                >
                  {savingAction
                    ? 'Saving…'
                    : actionMode === 'purchase'
                      ? 'Confirm Restock'
                      : 'Confirm Deduction'}
                </button>
              </form>
            </>
          ) : null}
        </aside>
      </div>

      {/* Add Supply Modal */}
      <StudioModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Supply"
        subtitle="Track stock levels & reorder threshold"
        maxWidth={420}
        onSubmit={handleAddSupply}
        footer={
          <>
            <button type="button" className={styles.outlineBtn} onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingSupply}
              className={styles.primaryBtn}
              style={{ opacity: savingSupply ? 0.65 : 1 }}
            >
              {savingSupply ? 'Saving…' : 'Save Supply'}
            </button>
          </>
        }
      >
        <label className={styles.field}>
          Supply Name *
          <input className={styles.input} value={newName} onChange={(e) => setNewName(e.target.value)} required />
        </label>
        <label className={styles.field}>
          Brand
          <input className={styles.input} value={newBrand} onChange={(e) => setNewBrand(e.target.value)} />
        </label>
        <label className={styles.field}>
          Reorder Level
          <input
            type="number"
            min="0"
            className={styles.input}
            value={newReorder}
            onChange={(e) => setNewReorder(e.target.value)}
          />
        </label>
      </StudioModal>

      {/* Confirm Delete Supply */}
      <StudioModal
        open={Boolean(confirmDeleteSupply)}
        onClose={() => setConfirmDeleteSupply(null)}
        title="Delete Supply Item?"
        subtitle="Supplies with purchase or usage history cannot be deleted; mark Inactive instead."
        maxWidth={400}
        footer={
          <>
            <button type="button" className={styles.outlineBtn} onClick={() => setConfirmDeleteSupply(null)}>
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!confirmDeleteSupply) return;
                await deleteSupply(confirmDeleteSupply.SupplyID);
                setConfirmDeleteSupply(null);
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
          Remove <strong>{confirmDeleteSupply?.SupplyName}</strong> from inventory?
        </p>
      </StudioModal>
    </div>
  );
}
