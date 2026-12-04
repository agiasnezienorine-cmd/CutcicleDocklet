import { useMemo, useState, type FormEvent } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  Edit3,
  Filter,
  MapPin,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { ClientDoodleAvatar } from '../../components/ClientAvatars';
import { AllergyCareIcon, VisitStampRow } from '../../components/StudioIllustrations';
import { StudioModal } from '../../components/ui/StudioModal';
import {
  useStore,
  type AppointmentRow,
  type CustomerRow,
  type PaymentMethod,
} from '../../context/StoreContext';
import styles from './ClientsPhase2.module.css';

type ClientFilter = 'All' | 'Repeat Clients' | 'Has Allergies' | 'Instagram' | 'In Person';

const FILTERS: ClientFilter[] = ['All', 'Repeat Clients', 'Has Allergies', 'Instagram', 'In Person'];

function getPreferenceChips(prefs: string): string[] {
  if (!prefs.trim()) return ['Natural Set'];
  return prefs
    .split(/[,&•]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);
}

export function ClientsPhase2() {
  const {
    customers,
    appointments,
    appointmentServices,
    services,
    payments,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    addPayment,
    getAppointmentTotal,
    getAppointmentPaid,
  } = useStore();

  const [filter, setFilter] = useState<ClientFilter>('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<number>(customers[0]?.CustomerID ?? 1);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerRow | null>(null);
  const [savingClient, setSavingClient] = useState(false);
  const [savingPay, setSavingPay] = useState(false);
  const [confirmDeleteClient, setConfirmDeleteClient] = useState<CustomerRow | null>(null);
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [allergies, setAllergies] = useState('');
  const [preferences, setPreferences] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const [inspectAppt, setInspectAppt] = useState<AppointmentRow | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('GCash');
  const [quickNote, setQuickNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      const clientAppts = appointments.filter((a) => a.CustomerID === c.CustomerID);
      if (filter === 'Has Allergies' && c.Allergies.toLowerCase() === 'none') return false;
      if (filter === 'Repeat Clients' && clientAppts.length <= 1) return false;
      if (filter === 'Instagram' && !clientAppts.some((a) => a.BookingSource === 'Instagram')) {
        return false;
      }
      if (filter === 'In Person' && !clientAppts.some((a) => a.BookingSource === 'In Person')) {
        return false;
      }
      if (q) {
        return (
          c.FullName.toLowerCase().includes(q) ||
          c.Address.toLowerCase().includes(q) ||
          c.ContactNo.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [customers, appointments, filter, searchQuery]);

  const selectedCustomer = customers.find((c) => c.CustomerID === selectedId) ?? customers[0];

  const getCustomerTotalSpend = (customerId: number) => {
    const apptIds = new Set(
      appointments.filter((a) => a.CustomerID === customerId).map((a) => a.AppointmentID)
    );
    return payments
      .filter((p) => apptIds.has(p.AppointmentID))
      .reduce((sum, p) => sum + p.Amount, 0);
  };

  const historyAppointments = useMemo(
    () =>
      selectedCustomer
        ? [...appointments]
            .filter((a) => a.CustomerID === selectedCustomer.CustomerID)
            .sort((a, b) => b.ApptDateTime.localeCompare(a.ApptDateTime))
        : [],
    [appointments, selectedCustomer]
  );

  const completedVisits = useMemo(
    () => historyAppointments.filter((a) => a.Status === 'Completed'),
    [historyAppointments]
  );

  const nextOrLatestAppt = completedVisits[0] ?? historyAppointments[0];

  const openAdd = () => {
    setEditing(null);
    setFullName('');
    setAddress('');
    setContactNo('');
    setAllergies('None');
    setPreferences('');
    setSpecialRequests('');
    setFormOpen(true);
  };

  const openEdit = (c: CustomerRow) => {
    setEditing(c);
    setFullName(c.FullName);
    setAddress(c.Address);
    setContactNo(c.ContactNo);
    setAllergies(c.Allergies);
    setPreferences(c.Preferences);
    setSpecialRequests(c.SpecialRequests);
    setFormOpen(true);
  };

  const handleSaveClient = async (e: FormEvent) => {
    e.preventDefault();
    if (savingClient) return;
    setSavingClient(true);
    try {
      const res = editing
        ? await updateCustomer({
            CustomerID: editing.CustomerID,
            FullName: fullName,
            Address: address,
            ContactNo: contactNo,
            Allergies: allergies || 'None',
            Preferences: preferences,
            SpecialRequests: specialRequests,
          })
        : await addCustomer({
            FullName: fullName,
            Address: address,
            ContactNo: contactNo,
            Allergies: allergies || 'None',
            Preferences: preferences,
            SpecialRequests: specialRequests,
          });
      if (res.ok) setFormOpen(false);
    } finally {
      setSavingClient(false);
    }
  };

  const handleQuickPay = async (e: FormEvent) => {
    e.preventDefault();
    if (!inspectAppt || savingPay) return;
    setSavingPay(true);
    try {
      const res = await addPayment({
        AppointmentID: inspectAppt.AppointmentID,
        PaymentDate: new Date().toISOString().slice(0, 10),
        Amount: Number(payAmount),
        Method: payMethod,
      });
      if (res.ok) {
        setPayAmount('');
        setInspectAppt(null);
      }
    } finally {
      setSavingPay(false);
    }
  };

  const hasAllergy = Boolean(
    selectedCustomer && selectedCustomer.Allergies.toLowerCase() !== 'none'
  );

  return (
    <div className={styles.clientsGrid} data-mobile-detail={mobileDetailOpen ? 'open' : 'list'}>
      {/* Left: Notched Client Directory */}
      <section className={styles.colCard}>
        <div className={styles.colHeader}>
          <h2 className={styles.colTitle}>Client Directory</h2>
          <button
            type="button"
            className={styles.circleIconBtn}
            onClick={() => setSearchOpen((o) => !o)}
            aria-label="Toggle client search"
          >
            <Search size={15} />
          </button>
        </div>

        {searchOpen ? (
          <input
            type="search"
            className={styles.searchInput}
            placeholder="Search name, barangay, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
        ) : null}

        <div className={styles.filterRow}>
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={`${styles.filterPill} ${filter === f ? styles.filterPillActive : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        <div className={styles.clientCardsGrid}>
          {filteredClients.map((client) => {
            const isSelected = selectedCustomer?.CustomerID === client.CustomerID;
            const totalSpend = getCustomerTotalSpend(client.CustomerID);
            const clientAppts = appointments.filter(
              (a) => a.CustomerID === client.CustomerID && a.Status === 'Completed'
            );
            const hasClientAllergy = client.Allergies.toLowerCase() !== 'none';

            return (
              <div
                key={client.CustomerID}
                className={`${styles.clientCard} ${isSelected ? styles.clientCardSelected : ''}`}
                onClick={() => {
                  setSelectedId(client.CustomerID);
                  setMobileDetailOpen(true);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    setSelectedId(client.CustomerID);
                    setMobileDetailOpen(true);
                  }
                }}
              >
                <div className={styles.portraitFrame}>
                  <ClientDoodleAvatar customerId={client.CustomerID} size={40} />
                </div>
                <div className={styles.idMetaCol}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                    <span className={styles.clientName}>{client.FullName}</span>
                    {hasClientAllergy ? (
                      <span className={styles.allergyDotBadge}>Allergy</span>
                    ) : null}
                  </div>
                  <div className={styles.clientAddr}>
                    {client.Address} • {clientAppts.length} visit{clientAppts.length === 1 ? '' : 's'}
                  </div>
                </div>
                <span className={`${styles.spendPill} ${isSelected ? styles.spendPillSelected : ''}`}>
                  ₱{totalSpend.toLocaleString()}
                </span>
                <ChevronRight
                  size={15}
                  strokeWidth={1.8}
                  style={{ color: isSelected ? 'rgba(255,255,255,0.72)' : '#98A2B3', flexShrink: 0 }}
                />
              </div>
            );
          })}
        </div>

        <div className={styles.floatingBar}>
          <button type="button" className={styles.barBtn} onClick={() => setFilter('All')}>
            <Filter size={13} /> Reset
          </button>
          <button
            type="button"
            className={`${styles.barBtn} ${styles.barBtnPrimary}`}
            onClick={openAdd}
          >
            <Plus size={13} /> Add Client
          </button>
          <button
            type="button"
            className={styles.barBtn}
            onClick={() => selectedCustomer && openEdit(selectedCustomer)}
          >
            <Edit3 size={13} /> Edit
          </button>
        </div>
      </section>

      {/* Middle: Customer Profile + Tibanga Mini-Map + Dual Date/Time-Ruler */}
      <section className={styles.colCard}>
        <button
          type="button"
          className={styles.mobileBackBtn}
          onClick={() => setMobileDetailOpen(false)}
        >
          <ArrowLeft size={14} strokeWidth={2} />
          Clients
        </button>
        {selectedCustomer ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <ClientDoodleAvatar customerId={selectedCustomer.CustomerID} size={68} />
                <div>
                  <h2 className={styles.heroClientName}>{selectedCustomer.FullName}</h2>
                  <div style={{ fontSize: 12.5, color: '#52525B', marginTop: 2 }}>
                    {selectedCustomer.ContactNo || 'No contact number'} • {completedVisits.length}{' '}
                    completed visit{completedVisits.length === 1 ? '' : 's'}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={{ color: '#111111', display: 'inline-flex' }} aria-hidden="true">
                  <DoodleIcon name="stars" size={22} boilId="boil" />
                </span>
                <button
                  type="button"
                  className={styles.circleIconBtn}
                  onClick={() => openEdit(selectedCustomer)}
                  aria-label="Edit client"
                >
                  <Edit3 size={15} />
                </button>
                <button
                  type="button"
                  className={styles.circleIconBtn}
                  style={{ borderColor: '#FECACA', backgroundColor: '#FEF2F2', color: '#E5484D' }}
                  onClick={() => setConfirmDeleteClient(selectedCustomer)}
                  aria-label="Delete client"
                  title="Delete Client"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            {hasAllergy ? (
              <span className={styles.allergyBanner}>
                <AllergyCareIcon /> Allergies: {selectedCustomer.Allergies}
              </span>
            ) : (
              <span style={{ fontSize: 12, color: '#667085' }}>
                Allergies: <strong>None</strong>
              </span>
            )}

            {/* Grouped iOS Contact Details (Location, Preferences, Special Requests) */}
            <div className={styles.groupedDetails}>
              <div className={styles.groupedRow}>
                <span className={styles.groupedLabel}>
                  <MapPin size={13} strokeWidth={1.8} /> Address
                </span>
                <strong className={styles.groupedValue}>{selectedCustomer.Address}</strong>
              </div>
              <div className={styles.groupedRow}>
                <span className={styles.groupedLabel}>Preferences</span>
                <strong className={styles.groupedValue}>
                  {selectedCustomer.Preferences || 'No saved preferences'}
                </strong>
              </div>
              <div className={styles.groupedRow}>
                <span className={styles.groupedLabel}>Special Requests</span>
                <strong className={styles.groupedValue}>
                  {selectedCustomer.SpecialRequests || 'None'}
                </strong>
              </div>
            </div>

            {/* Dual Frosted Date & Dark-Glass Time-Ruler Widget (21168_2 & 21169_2) */}
            <div className={styles.dualWidgetRow}>
              <div className={styles.frostedDateCard}>
                <span style={{ fontSize: 10.5, fontWeight: 600, color: '#667085', textTransform: 'uppercase' }}>
                  Latest Visit
                </span>
                <div
                  className="tabular"
                  style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: '#0B101B' }}
                >
                  {nextOrLatestAppt ? nextOrLatestAppt.ApptDateTime.slice(0, 10) : 'No visits'}
                </div>
                <span style={{ fontSize: 11, color: '#667085' }}>
                  {nextOrLatestAppt?.BookingSource ?? 'Walk-in'}
                </span>
              </div>

              <div className={styles.darkTimeRuler}>
                <span style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' }}>
                  Preferred Window
                </span>
                <div className={styles.rulerScale}>
                  <span>09</span>
                  <span>11</span>
                  <span style={{ color: '#FFFFFF', fontWeight: 700 }}>13</span>
                  <span>15</span>
                  <span>17</span>
                </div>
                <div className={styles.rulerActivePill}>
                  {nextOrLatestAppt
                    ? `${nextOrLatestAppt.ApptDateTime.slice(11, 16)} – ${nextOrLatestAppt.ApptEndTime.slice(11, 16)}`
                    : '10:00 – 12:00'}
                </div>
              </div>
            </div>

            {/* Editorial Visit Calendar */}
            <div
              style={{
                backgroundColor: '#FBF8F1',
                border: '1px solid #E7E3DA',
                borderRadius: 16,
                padding: '12px 14px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#111111' }}>
                  Visit Calendar
                </span>
                <span className="tabular" style={{ fontSize: 11, color: '#52525B' }}>
                  {completedVisits.length} completed
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 4, textAlign: 'center' }}>
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <span key={`${d}-${i}`} style={{ fontSize: 10, fontWeight: 700, color: '#52525B' }}>{d}</span>
                ))}
                {Array.from({ length: 14 }, (_, idx) => {
                  const dayNum = idx + 1;
                  const isoDay = `2026-12-${String(dayNum).padStart(2, '0')}`;
                  const hasVisit = completedVisits.some((a) => a.ApptDateTime.startsWith(isoDay));
                  return (
                    <span
                      key={isoDay}
                      className="tabular"
                      style={{
                        fontSize: 11,
                        fontWeight: hasVisit ? 700 : 500,
                        padding: '3px 0',
                        borderRadius: 999,
                        backgroundColor: hasVisit ? '#0D0D0F' : 'transparent',
                        color: hasVisit ? '#FFFFFF' : '#3F3F46',
                        border: hasVisit ? '1px solid #111111' : '1px dashed transparent',
                      }}
                    >
                      {dayNum}
                    </span>
                  );
                })}
              </div>
            </div>
          </>
        ) : null}
      </section>

      {/* Right: Vertical Visual Timeline in Cobalt Glass Panel */}
      <section className={styles.darkColCard}>
        <div className={styles.colHeader}>
          <h2 className={styles.darkColTitle}>Visit Timeline</h2>
          <span style={{ color: '#FFFFFF' }}>
            <DoodleIcon name="sparkle-heart" size={18} boilId="boil" />
          </span>
        </div>

        <div className={styles.timelineList}>
          {historyAppointments.map((appt) => {
            const svcNames = appointmentServices
              .filter((as) => as.AppointmentID === appt.AppointmentID)
              .map((as) => services.find((s) => s.ServiceID === as.ServiceID)?.ServiceName)
              .filter(Boolean)
              .join(', ');
            const total = getAppointmentTotal(appt.AppointmentID);
            const paid = getAppointmentPaid(appt.AppointmentID);
            const apptPayments = payments.filter((p) => p.AppointmentID === appt.AppointmentID);
            const methodLabel = apptPayments[0]?.Method ?? 'Cash';
            const dotColor =
              appt.Status === 'Completed'
                ? '#22C55E'
                : appt.Status === 'Booked'
                  ? '#38BDF8'
                  : '#E5484D';

            return (
              <div key={appt.AppointmentID} className={styles.timelineNodeWrap}>
                <span
                  className={styles.timelineNodeDot}
                  style={{
                    backgroundColor: dotColor,
                    boxShadow: `0 0 10px ${dotColor}99`,
                  }}
                />
                <div className={styles.visitCard}>
                  <div className={styles.visitCardTop}>
                    <span className={styles.visitDate}>
                      {appt.ApptDateTime.slice(0, 10)} • {appt.ApptDateTime.slice(11, 16)}
                    </span>
                    <button
                      type="button"
                      className={styles.darkArrowBtn}
                      onClick={() => setInspectAppt(appt)}
                      aria-label="Inspect or log payment"
                    >
                      <ArrowUpRight size={13} />
                    </button>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{svcNames || 'Nail Set'}</div>
                  <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.68)' }}>
                    {appt.BookingSource} • {appt.Status}
                  </div>
                  {appt.InspoImageUrl ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <img
                        src={appt.InspoImageUrl}
                        alt={appt.InspoFileName ?? 'Client inspo'}
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          objectFit: 'cover',
                          border: '1px solid rgba(255,255,255,0.2)',
                        }}
                      />
                      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)' }}>
                        {appt.InspoFileName || 'Nail Inspo'}
                      </span>
                    </div>
                  ) : null}
                  <div className="tabular" style={{ fontSize: 12, fontWeight: 700, color: '#22C55E' }}>
                    ₱{paid.toLocaleString()} / ₱{total.toLocaleString()} ({methodLabel})
                  </div>
                </div>
              </div>
            );
          })}
          {historyAppointments.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0' }}>
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>
                Ready for the next beautiful set.
              </span>
              <span style={{ color: '#FFFFFF', opacity: 0.85 }} aria-hidden="true">
                <DoodleIcon name="calendar" size={26} boilId="boil" />
              </span>
            </div>
          ) : null}
        </div>

        {/* Stacked Sculpted Folder-Tab Cards (Eliminates Empty Vertical Space) */}
        {selectedCustomer ? (
          <div className={styles.foldersStack}>
            {/* Folder 1: Client Inspo Folder (BR9) */}
            <div className={styles.folderCard}>
              <span className={styles.folderTab}>
                <DoodleIcon name="image" size={12} boilId="boil" /> Client Inspo
              </span>
              {historyAppointments.some((a) => Boolean(a.InspoImageUrl)) ? (
                <div className={styles.inspoThumbGrid}>
                  {historyAppointments
                    .filter((a) => Boolean(a.InspoImageUrl))
                    .slice(0, 4)
                    .map((a) => (
                      <img
                        key={a.AppointmentID}
                        src={a.InspoImageUrl}
                        alt={a.InspoFileName ?? 'Saved inspo'}
                        className={styles.inspoThumb}
                      />
                    ))}
                </div>
              ) : (
                <div className={styles.stickerPrompt}>
                  <span>No inspo yet — Upload in Booking</span>
                  <button
                    type="button"
                    onClick={() => openEdit(selectedCustomer)}
                    style={{
                      border: 0,
                      borderRadius: 999,
                      backgroundColor: '#0B101B',
                      color: '#FFFFFF',
                      fontSize: 10.5,
                      fontWeight: 700,
                      padding: '4px 9px',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    + Book Set
                  </button>
                </div>
              )}
            </div>

            {/* Folder 2: Visit Stamp & Style Folder (21484.jpg 0/10 + BR5) */}
            <div className={styles.folderCard}>
              <span className={styles.folderTab}>
                <DoodleIcon name="stamp" size={12} boilId="boil" /> Visit Stamp ({Math.min(10, completedVisits.length)}/10)
              </span>
              <VisitStampRow count={completedVisits.length} />
              <div className={styles.styleChips}>
                {getPreferenceChips(selectedCustomer.Preferences).map((chip) => (
                  <span key={chip} className={styles.styleChip}>
                    {chip}
                  </span>
                ))}
                <span
                  className={styles.styleChip}
                  style={
                    hasAllergy
                      ? { backgroundColor: 'rgba(229, 72, 77, 0.28)', borderColor: '#FCA5A5' }
                      : undefined
                  }
                >
                  Allergies: {selectedCustomer.Allergies}
                </span>
              </div>
              <form
                className={styles.quickNoteRow}
                onSubmit={async (e: FormEvent) => {
                  e.preventDefault();
                  if (!quickNote.trim() || savingNote) return;
                  setSavingNote(true);
                  try {
                    const res = await updateCustomer({
                      ...selectedCustomer,
                      SpecialRequests: quickNote.trim(),
                    });
                    if (res.ok) setQuickNote('');
                  } finally {
                    setSavingNote(false);
                  }
                }}
              >
                <input
                  className={styles.quickNoteInput}
                  placeholder="Quick note (e.g. prefers afternoon)..."
                  value={quickNote}
                  onChange={(e) => setQuickNote(e.target.value)}
                />
                <button type="submit" disabled={savingNote} className={styles.quickNoteBtn}>
                  {savingNote ? '…' : 'Save'}
                </button>
              </form>
            </div>
          </div>
        ) : null}
      </section>

      {/* Add/Edit Client Modal */}
      <StudioModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Client' : 'Add Client'}
        subtitle="Client contact details, allergies & preferences"
        maxWidth={460}
        onSubmit={handleSaveClient}
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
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
            <button type="submit" disabled={savingClient} className={styles.primaryBtn}>
              {savingClient ? 'Saving…' : 'Save Client'}
            </button>
          </>
        }
      >
        <input
          className={styles.input}
          placeholder="Full Name *"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <input
          className={styles.input}
          placeholder="Address *"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
        />
        <input
          className={styles.input}
          placeholder="Contact No"
          value={contactNo}
          onChange={(e) => setContactNo(e.target.value)}
        />
        <input
          className={styles.input}
          placeholder="Allergies (defaults to None)"
          value={allergies}
          onChange={(e) => setAllergies(e.target.value)}
        />
        <input
          className={styles.input}
          placeholder="Preferences"
          value={preferences}
          onChange={(e) => setPreferences(e.target.value)}
        />
        <input
          className={styles.input}
          placeholder="Special Requests"
          value={specialRequests}
          onChange={(e) => setSpecialRequests(e.target.value)}
        />
      </StudioModal>

      {/* Inspect / Log Payment Modal */}
      <StudioModal
        open={Boolean(inspectAppt)}
        onClose={() => setInspectAppt(null)}
        title="Log Payment"
        subtitle={
          inspectAppt
            ? `Remaining balance: ₱${Math.max(
                0,
                getAppointmentTotal(inspectAppt.AppointmentID) -
                  getAppointmentPaid(inspectAppt.AppointmentID)
              ).toLocaleString()}`
            : undefined
        }
        maxWidth={420}
        onSubmit={handleQuickPay}
        footer={
          <>
            <button
              type="button"
              onClick={() => setInspectAppt(null)}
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
            <button type="submit" disabled={savingPay} className={styles.primaryBtn}>
              {savingPay ? 'Recording…' : 'Record Payment'}
            </button>
          </>
        }
      >
        <input
          type="number"
          min="1"
          className={styles.input}
          placeholder="Payment Amount (₱)"
          value={payAmount}
          onChange={(e) => setPayAmount(e.target.value)}
          required
        />
        <select
          className={styles.input}
          value={payMethod}
          onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
        >
          <option value="GCash">GCash</option>
          <option value="Cash">Cash</option>
        </select>
      </StudioModal>

      {/* Confirm Delete Client */}
      <StudioModal
        open={Boolean(confirmDeleteClient)}
        onClose={() => setConfirmDeleteClient(null)}
        title="Delete Client Record?"
        subtitle="Clients with linked appointments cannot be removed."
        maxWidth={400}
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfirmDeleteClient(null)}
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
                if (!confirmDeleteClient) return;
                await deleteCustomer(confirmDeleteClient.CustomerID);
                setConfirmDeleteClient(null);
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
          Remove <strong>{confirmDeleteClient?.FullName}</strong> from the studio directory?
        </p>
      </StudioModal>
    </div>
  );
}
