import { useMemo, useState, type FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { EmbossedNeedleGauge } from '../../components/IosKit';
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

  const handleConfirmAction = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedSupply) return;
    const res =
      actionMode === 'purchase'
        ? logPurchase({
            SupplierID: supplierId,
            PurchaseDate: actionDate,
            SupplyID: selectedSupply.SupplyID,
            Quantity: qty,
            UnitCost: Number(unitCost),
          })
        : logSupplyUsage({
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
  };

  const handleAddSupply = (e: FormEvent) => {
    e.preventDefault();
    const res = addSupply({
      SupplyName: newName,
      Brand: newBrand,
      ReorderLevel: Number(newReorder),
    });
    if (res.ok) {
      setNewName('');
      setNewBrand('');
      setAddOpen(false);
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

      {/* 3-Column Interactive Spatial Layout (21175.jpg) */}
      <div className={styles.spatialGrid}>
        {/* Left Column (280px): Supply List */}
        <aside className={styles.panelCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className={styles.panelTitle}>Studio Supplies</h2>
            <span className="tabular" style={{ fontSize: 11.5, color: '#667085' }}>
              {zoneSupplies.length} items
            </span>
          </div>

          <div className={styles.supplyList}>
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
          </div>
        </aside>

        {/* Center Column: Interactive Nail Studio Workstation Schematic */}
        <section className={styles.schematicCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 className={styles.panelTitle}>Nail Table Zone Map</h2>
            <div className={styles.zoneChips}>
              {(['All', 'Prep', 'Gel', 'Tips', 'Archive'] as StationZone[]).map((z) => (
                <button
                  key={z}
                  type="button"
                  className={`${styles.zoneChip} ${activeZone === z ? styles.zoneChipActive : ''}`}
                  onClick={() => setActiveZone(z)}
                >
                  {z}
                </button>
              ))}
            </div>
          </div>

          <svg viewBox="0 0 460 360" width="100%" height="340" role="img" aria-label="Nail Studio Workstation Schematic">
            <defs>
              <pattern id="zoneHatch" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
                <rect width="8" height="8" fill="#F8FAFC" />
                <line x1="0" y1="0" x2="0" y2="8" stroke="#E2E8F0" strokeWidth="2" />
              </pattern>
            </defs>

            {/* Outer Nail Table Silhouette */}
            <rect x="20" y="16" width="420" height="328" rx="34" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />

            {/* Zone 1: Prep & Sanitation */}
            <g
              onClick={() => setActiveZone('Prep')}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x="40"
                y="36"
                width="180"
                height="130"
                rx="18"
                fill={activeZone === 'Prep' ? '#0B101B' : 'url(#zoneHatch)'}
                stroke={activeZone === 'Prep' ? '#0B101B' : '#CBD5E1'}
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
              onClick={() => setActiveZone('Gel')}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x="240"
                y="36"
                width="180"
                height="130"
                rx="18"
                fill={activeZone === 'Gel' ? '#0B101B' : '#FFFFFF'}
                stroke={activeZone === 'Gel' ? '#0B101B' : '#CBD5E1'}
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
              onClick={() => setActiveZone('Tips')}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x="40"
                y="186"
                width="180"
                height="134"
                rx="18"
                fill={activeZone === 'Tips' ? '#0B101B' : '#FFFFFF'}
                stroke={activeZone === 'Tips' ? '#0B101B' : '#CBD5E1'}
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
              onClick={() => setActiveZone('Archive')}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x="240"
                y="186"
                width="180"
                height="134"
                rx="18"
                fill={activeZone === 'Archive' ? '#0B101B' : 'url(#zoneHatch)'}
                stroke={activeZone === 'Archive' ? '#0B101B' : '#CBD5E1'}
                strokeWidth="1.5"
              />
              <text x="258" y="214" fontSize="13" fontWeight="700" fill={activeZone === 'Archive' ? '#FFFFFF' : '#0B101B'}>
                Inactive / Archive
              </text>
              <text x="258" y="234" fontSize="11" fill={activeZone === 'Archive' ? 'rgba(255,255,255,0.72)' : '#667085'}>
                Usable until 0 (BR14)
              </text>
            </g>
          </svg>
        </section>

        {/* Right Column (320px): Zone & Item Action Panel */}
        <aside className={`${styles.panelCard} ${shakePanel ? styles.shake : ''}`}>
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
                  onClick={() => deleteSupply(selectedSupply.SupplyID)}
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
                  title="Delete Supply (BR14)"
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
                <span>Active Inventory (BR14)</span>
                <button
                  type="button"
                  role="switch"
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
                  Restock (BR15)
                </button>
                <button
                  type="button"
                  className={`${styles.tabBtn} ${actionMode === 'usage' ? styles.tabBtnActive : ''}`}
                  onClick={() => {
                    setActionMode('usage');
                    setFormError('');
                  }}
                >
                  Use Stock (BR16)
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
                      UnitCost (₱)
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

                <button type="submit" className={styles.confirmGreenBtn}>
                  {actionMode === 'purchase' ? 'Confirm Restock' : 'Confirm Deduction'}
                </button>
              </form>
            </>
          ) : null}
        </aside>
      </div>

      {/* Add Supply Modal */}
      {addOpen ? (
        <div className={styles.backdrop} onClick={() => setAddOpen(false)}>
          <form className={styles.modalCard} onClick={(e) => e.stopPropagation()} onSubmit={handleAddSupply}>
            <div className={styles.headerRow}>
              <h2 className={styles.panelTitle}>Add New Supply</h2>
              <button type="button" className={styles.outlineBtn} onClick={() => setAddOpen(false)}>
                <X size={14} />
              </button>
            </div>
            <label className={styles.field}>
              SupplyName *
              <input className={styles.input} value={newName} onChange={(e) => setNewName(e.target.value)} required />
            </label>
            <label className={styles.field}>
              Brand
              <input className={styles.input} value={newBrand} onChange={(e) => setNewBrand(e.target.value)} />
            </label>
            <label className={styles.field}>
              ReorderLevel
              <input
                type="number"
                className={styles.input}
                value={newReorder}
                onChange={(e) => setNewReorder(e.target.value)}
              />
            </label>
            <button type="submit" className={styles.primaryBtn} style={{ justifyContent: 'center' }}>
              Save Supply
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
