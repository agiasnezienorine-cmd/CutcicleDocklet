import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Edit3,
  Filter,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { AllergyCareIcon } from '../../components/StudioIllustrations';
import {
  useStore,
  type AppointmentRow,
  type CustomerRow,
  type PaymentMethod,
} from '../../context/StoreContext';
import styles from './ClientsPhase2.module.css';

type ClientFilter = 'All' | 'Repeat Clients' | 'Has Allergies' | 'Instagram' | 'In Person';

const FILTERS: ClientFilter[] = ['All', 'Repeat Clients', 'Has Allergies', 'Instagram', 'In Person'];
const AVATAR_RINGS = ['#F97316', '#10B981', '#6366F1', '#F43F5E'];

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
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

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerRow | null>(null);
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [allergies, setAllergies] = useState('');
  const [preferences, setPreferences] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const [inspectAppt, setInspectAppt] = useState<AppointmentRow | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('GCash');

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

  const nextOrLatestAppt = historyAppointments[0];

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

  const handleSaveClient = (e: FormEvent) => {
    e.preventDefault();
    const res = editing
      ? updateCustomer({
          CustomerID: editing.CustomerID,
          FullName: fullName,
          Address: address,
          ContactNo: contactNo,
          Allergies: allergies || 'None',
          Preferences: preferences,
          SpecialRequests: specialRequests,
        })
      : addCustomer({
          FullName: fullName,
          Address: address,
          ContactNo: contactNo,
          Allergies: allergies || 'None',
          Preferences: preferences,
          SpecialRequests: specialRequests,
        });
    if (res.ok) setFormOpen(false);
  };

  const handleQuickPay = (e: FormEvent) => {
    e.preventDefault();
    if (!inspectAppt) return;
    const res = addPayment({
      AppointmentID: inspectAppt.AppointmentID,
      PaymentDate: new Date().toISOString().slice(0, 10),
      Amount: Number(payAmount),
      Method: payMethod,
    });
    if (res.ok) {
      setPayAmount('');
      setInspectAppt(null);
    }
  };

  const hasAllergy = Boolean(
    selectedCustomer && selectedCustomer.Allergies.toLowerCase() !== 'none'
  );

  return (
    <div className={styles.clientsGrid}>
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
          {filteredClients.map((client, idx) => {
            const isSelected = selectedCustomer?.CustomerID === client.CustomerID;
            const totalSpend = getCustomerTotalSpend(client.CustomerID);
            const ringColor = AVATAR_RINGS[idx % AVATAR_RINGS.length];
            return (
              <div
                key={client.CustomerID}
                className={`${styles.clientCard} ${isSelected ? styles.clientCardSelected : ''}`}
                onClick={() => setSelectedId(client.CustomerID)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelectedId(client.CustomerID);
                }}
              >
                <span className={styles.cornerSpendBadge}>₱{totalSpend.toLocaleString()}</span>
                <div className={styles.avatarRing} style={{ border: `2px solid ${ringColor}` }}>
                  <div className={styles.avatarInner}>{getInitials(client.FullName)}</div>
                </div>
                <div>
                  <div className={styles.clientName}>{client.FullName}</div>
                  <div className={styles.clientAddr}>{client.Address}</div>
                </div>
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
        {selectedCustomer ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <h2 className={styles.heroClientName}>{selectedCustomer.FullName}</h2>
                <div style={{ fontSize: 12.5, color: '#667085', marginTop: 2 }}>
                  {selectedCustomer.ContactNo || 'No contact number'} • {historyAppointments.length}{' '}
                  visit(s)
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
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
                  onClick={() => deleteCustomer(selectedCustomer.CustomerID)}
                  aria-label="Delete client"
                  title="Delete Client"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            {hasAllergy ? (
              <span className={styles.allergyBanner}>
                <AllergyCareIcon /> Allergy (BR5): {selectedCustomer.Allergies}
              </span>
            ) : (
              <span style={{ fontSize: 12, color: '#667085' }}>
                Allergies (BR5): <strong>None</strong>
              </span>
            )}

            {/* Stylized Iligan City / Tibanga Mini-Map Widget */}
            <div className={styles.mapCard}>
              <svg viewBox="0 0 360 136" width="100%" height="136" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <rect width="360" height="136" fill="#F1F5F9" />
                <path d="M0 44h360M0 92h360M76 0v136M196 0v136M296 0v136" stroke="#E2E8F0" strokeWidth="6" />
                <path d="M30 120 L140 62 L280 28" stroke="#CBD5E1" strokeWidth="3" strokeDasharray="6 4" fill="none" />
                <circle cx="196" cy="64" r="18" fill="rgba(249, 115, 22, 0.2)" />
                <circle cx="196" cy="64" r="7" fill="#F97316" stroke="#FFFFFF" strokeWidth="2" />
              </svg>
              <div className={styles.mapOverlayPill}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, color: '#0B101B' }}>
                  <MapPin size={14} color="#F97316" /> {selectedCustomer.Address}
                </span>
                <span style={{ color: '#667085', fontSize: 11 }}>Tibanga • Iligan City</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5 }}>
              <div>
                <span style={{ color: '#667085' }}>Preferences: </span>
                <strong style={{ color: '#0B101B' }}>
                  {selectedCustomer.Preferences || 'No saved preferences'}
                </strong>
              </div>
              <div>
                <span style={{ color: '#667085' }}>Special Requests: </span>
                <strong style={{ color: '#0B101B' }}>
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
          </>
        ) : null}
      </section>

      {/* Right: Vertical Visual Timeline in Dark Gradient Glass Panel */}
      <section className={styles.darkColCard}>
        <div className={styles.colHeader}>
          <h2 className={styles.darkColTitle}>Visit Timeline</h2>
          <Sparkles size={16} color="#FFFFFF" />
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

            return (
              <div key={appt.AppointmentID} className={styles.timelineNodeWrap}>
                <span className={styles.timelineNodeDot} />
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
                        {appt.InspoFileName || 'Nail Inspo (BR9)'}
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
        </div>
      </section>

      {/* Add/Edit Client Modal */}
      {formOpen ? (
        <div className={styles.backdrop} onClick={() => setFormOpen(false)}>
          <form
            className={styles.modalCard}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveClient}
          >
            <div className={styles.colHeader}>
              <h3 style={{ fontSize: 17, fontWeight: 700 }}>
                {editing ? 'Edit Client' : 'Add Client'}
              </h3>
              <button
                type="button"
                className={styles.circleIconBtn}
                onClick={() => setFormOpen(false)}
                aria-label="Close"
              >
                <X size={14} />
              </button>
            </div>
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
            <button type="submit" className={styles.primaryBtn}>
              Save Client
            </button>
          </form>
        </div>
      ) : null}

      {/* Inspect / Log Payment Modal */}
      {inspectAppt ? (
        <div className={styles.backdrop} onClick={() => setInspectAppt(null)}>
          <form
            className={styles.modalCard}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleQuickPay}
          >
            <div className={styles.colHeader}>
              <h3 style={{ fontSize: 17, fontWeight: 700 }}>Log Payment (BR12)</h3>
              <button
                type="button"
                className={styles.circleIconBtn}
                onClick={() => setInspectAppt(null)}
                aria-label="Close"
              >
                <X size={14} />
              </button>
            </div>
            <div className="tabular" style={{ fontSize: 13, color: '#667085' }}>
              Remaining balance: ₱
              {Math.max(
                0,
                getAppointmentTotal(inspectAppt.AppointmentID) -
                  getAppointmentPaid(inspectAppt.AppointmentID)
              ).toLocaleString()}
            </div>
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
            <button type="submit" className={styles.primaryBtn}>
              Record Payment
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
