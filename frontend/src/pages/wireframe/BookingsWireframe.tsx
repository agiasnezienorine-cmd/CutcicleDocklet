import { useMemo, useState, type FormEvent } from 'react';
import {
  useStore,
  type AppointmentRow,
  type AppointmentStatus,
  type BookingSource,
} from '../../context/StoreContext';
import styles from './wireframe.module.css';

type CalendarView = 'Day' | 'Week' | 'Month';

function subtract30Min(iso: string): string {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - 30);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function BookingsWireframe() {
  const {
    appointments,
    appointmentServices,
    customers,
    services,
    saveAppointment,
    updateAppointmentStatus,
    getAppointmentTotal,
    getAppointmentPaid,
  } = useStore();

  const [viewMode, setViewMode] = useState<CalendarView>('Week');
  const [focusDate, setFocusDate] = useState('2026-12-02');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | undefined>(undefined);

  // Modal Form State
  const [customerId, setCustomerId] = useState<number>(customers[0]?.CustomerID ?? 1);
  const [apptDateTime, setApptDateTime] = useState('2026-12-02T17:00');
  const [bookingSource, setBookingSource] = useState<BookingSource>('Instagram');
  const [withHairService, setWithHairService] = useState(false);
  const [designNote, setDesignNote] = useState('');
  const [designReceived, setDesignReceived] = useState(false);
  const [status, setStatus] = useState<AppointmentStatus>('Booked');
  const [selectedServiceIds, setSelectedServiceIds] = useState<number[]>([1]);
  const [formError, setFormError] = useState('');

  const selectedCustomer = customers.find((c) => c.CustomerID === customerId);
  const hasAllergy = Boolean(
    selectedCustomer && selectedCustomer.Allergies.toLowerCase() !== 'none'
  );

  const openNewModal = () => {
    setEditingId(undefined);
    setCustomerId(customers[0]?.CustomerID ?? 1);
    setApptDateTime(`${focusDate}T17:00`);
    setBookingSource('Instagram');
    setWithHairService(false);
    setDesignNote('');
    setDesignReceived(false);
    setStatus('Booked');
    setSelectedServiceIds([1]);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (appt: AppointmentRow) => {
    setEditingId(appt.AppointmentID);
    setCustomerId(appt.CustomerID);
    setApptDateTime(appt.ApptDateTime);
    setBookingSource(appt.BookingSource);
    setWithHairService(appt.WithHairService);
    setDesignNote(appt.DesignNote);
    setDesignReceived(appt.DesignReceived);
    setStatus(appt.Status);
    const sids = appointmentServices
      .filter((as) => as.AppointmentID === appt.AppointmentID)
      .map((as) => as.ServiceID);
    setSelectedServiceIds(sids);
    setFormError('');
    setModalOpen(true);
  };

  const toggleService = (sid: number) => {
    setSelectedServiceIds((prev) =>
      prev.includes(sid) ? prev.filter((id) => id !== sid) : [...prev, sid]
    );
  };

  const computedPreview = useMemo(() => {
    const chosen = services.filter((s) => selectedServiceIds.includes(s.ServiceID));
    const totalHours = chosen.reduce((sum, s) => sum + s.DurationHours, 0);
    const totalDue = chosen.reduce((sum, s) => {
      const price =
        withHairService && s.ServiceName.toLowerCase() !== 'removal' ? 300 : s.Price;
      return sum + price;
    }, 0);
    return { totalHours, totalDue };
  }, [selectedServiceIds, services, withHairService]);

  const filteredAppointments = useMemo(() => {
    return [...appointments]
      .filter((a) => {
        const d = a.ApptDateTime.slice(0, 10);
        if (viewMode === 'Day') return d === focusDate;
        if (viewMode === 'Week') {
          const base = new Date(focusDate);
          const cur = new Date(d);
          const diffDays = Math.abs(cur.getTime() - base.getTime()) / (1000 * 60 * 60 * 24);
          return diffDays <= 6;
        }
        return d.slice(0, 7) === focusDate.slice(0, 7);
      })
      .sort((a, b) => a.ApptDateTime.localeCompare(b.ApptDateTime));
  }, [appointments, viewMode, focusDate]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const res = await saveAppointment({
      AppointmentID: editingId,
      CustomerID: customerId,
      ApptDateTime: apptDateTime,
      BookingSource: bookingSource,
      WithHairService: withHairService,
      DesignNote: designNote,
      DesignReceived: designReceived,
      Status: status,
      ServiceIDs: selectedServiceIds,
    });
    if (!res.ok) {
      setFormError(res.error ?? 'Failed to save appointment.');
    } else {
      setModalOpen(false);
    }
  };

  return (
    <div>
      <div className={styles.row} style={{ justifyContent: 'space-between', marginBottom: 12 }}>
        <div>
          <h2>Bookings &amp; Schedule (BR6–BR10)</h2>
          <p className={styles.muted}>
            Active appointments (Booked / Completed) enforce a 30-min prep buffer before start.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="date"
            className={styles.input}
            value={focusDate}
            onChange={(e) => setFocusDate(e.target.value)}
            aria-label="Focus date"
          />
          {(['Day', 'Week', 'Month'] as CalendarView[]).map((mode) => (
            <button
              key={mode}
              type="button"
              className={viewMode === mode ? styles.btnPrimary : styles.btn}
              onClick={() => setViewMode(mode)}
            >
              {mode}
            </button>
          ))}
          <button type="button" className={styles.btnPrimary} onClick={openNewModal}>
            + New Booking
          </button>
        </div>
      </div>

      <div className={styles.box}>
        <h3>
          {viewMode} Schedule ({filteredAppointments.length} shown)
        </h3>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Prep Window (BR8)</th>
              <th>Service Time</th>
              <th>Customer</th>
              <th>Services &amp; Hair Promo (BR4)</th>
              <th>Source / Design (BR9)</th>
              <th>Status (BR10)</th>
              <th>Due / Paid</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAppointments.map((a) => {
              const cust = customers.find((c) => c.CustomerID === a.CustomerID);
              const items = appointmentServices
                .filter((as) => as.AppointmentID === a.AppointmentID)
                .map((as) => {
                  const svc = services.find((s) => s.ServiceID === as.ServiceID);
                  return `${svc?.ServiceName ?? 'Service'} (₱${as.UnitPrice})`;
                })
                .join(', ');
              const due = getAppointmentTotal(a.AppointmentID);
              const paid = getAppointmentPaid(a.AppointmentID);

              return (
                <tr key={a.AppointmentID}>
                  <td>#{a.AppointmentID}</td>
                  <td>
                    {a.Status === 'Booked' || a.Status === 'Completed'
                      ? `${subtract30Min(a.ApptDateTime)} – ${a.ApptDateTime.slice(11)}`
                      : 'No block'}
                  </td>
                  <td>
                    {a.ApptDateTime.replace('T', ' ')} → {a.ApptEndTime.slice(11)}
                  </td>
                  <td>
                    <strong>{cust?.FullName}</strong>
                    {cust && cust.Allergies.toLowerCase() !== 'none' ? (
                      <div className={styles.muted}>Allergy: {cust.Allergies}</div>
                    ) : null}
                  </td>
                  <td>
                    {items}
                    {a.WithHairService ? (
                      <div>
                        <span className={styles.badge}>WithHairService ₱300 (BR4)</span>
                      </div>
                    ) : null}
                  </td>
                  <td>
                    <div>{a.BookingSource}</div>
                    {a.DesignReceived ? (
                      <span className={styles.badge}>Design Received</span>
                    ) : (
                      <span className={styles.badge}>Design Not Received (BR9)</span>
                    )}
                    {a.DesignNote ? <div className={styles.muted}>{a.DesignNote}</div> : null}
                  </td>
                  <td>
                    <select
                      className={styles.select}
                      value={a.Status}
                      onChange={(e) =>
                        updateAppointmentStatus(
                          a.AppointmentID,
                          e.target.value as AppointmentStatus
                        )
                      }
                    >
                      <option value="Booked">Booked</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                      <option value="No-show">No-show</option>
                    </select>
                  </td>
                  <td>
                    ₱{due} / Paid ₱{paid}
                  </td>
                  <td>
                    <button
                      type="button"
                      className={styles.btn}
                      onClick={() => openEditModal(a)}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              );
            })}
            {filteredAppointments.length === 0 ? (
              <tr>
                <td colSpan={9}>No appointments in this {viewMode.toLowerCase()} range.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {modalOpen ? (
        <div className={styles.modalBackdrop} role="dialog" aria-modal="true">
          <div className={styles.modalBox}>
            <div className={styles.row} style={{ justifyContent: 'space-between', marginBottom: 8 }}>
              <h3>{editingId ? `Edit Appointment #${editingId}` : 'New Appointment'}</h3>
              <button type="button" className={styles.btn} onClick={() => setModalOpen(false)}>
                Close
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className={styles.formGroup}>
                <label htmlFor="appt-customer">Customer *</label>
                <select
                  id="appt-customer"
                  className={styles.select}
                  value={customerId}
                  onChange={(e) => setCustomerId(Number(e.target.value))}
                >
                  {customers.map((c) => (
                    <option key={c.CustomerID} value={c.CustomerID}>
                      {c.FullName} ({c.Address})
                    </option>
                  ))}
                </select>
              </div>

              {hasAllergy ? (
                <div className={`${styles.alertBox} ${styles.alertWarning}`} style={{ marginBottom: 10 }}>
                  <span>
                    <strong>Allergy Warning (BR5):</strong> {selectedCustomer?.Allergies}
                  </span>
                </div>
              ) : null}

              <div className={styles.row}>
                <div className={`${styles.col} ${styles.formGroup}`}>
                  <label htmlFor="appt-start">Start Date &amp; Time *</label>
                  <input
                    id="appt-start"
                    type="datetime-local"
                    className={styles.input}
                    value={apptDateTime}
                    onChange={(e) => setApptDateTime(e.target.value)}
                    required
                  />
                </div>
                <div className={`${styles.col} ${styles.formGroup}`}>
                  <label htmlFor="appt-source">Booking Source *</label>
                  <select
                    id="appt-source"
                    className={styles.select}
                    value={bookingSource}
                    onChange={(e) => setBookingSource(e.target.value as BookingSource)}
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="Social Media">Social Media</option>
                    <option value="In Person">In Person</option>
                  </select>
                </div>
              </div>

              <div className={styles.formGroup}>
                <span>Services * (at least 1 required, BR6)</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                  {services.map((s) => (
                    <label key={s.ServiceID} style={{ display: 'flex', gap: 4, fontSize: 13 }}>
                      <input
                        type="checkbox"
                        checked={selectedServiceIds.includes(s.ServiceID)}
                        onChange={() => toggleService(s.ServiceID)}
                      />
                      {s.ServiceName} (₱
                      {withHairService && s.ServiceName.toLowerCase() !== 'removal'
                        ? 300
                        : s.Price}
                      , {s.DurationHours}h)
                    </label>
                  ))}
                </div>
              </div>

              <div className={styles.row} style={{ marginBottom: 10 }}>
                <label style={{ display: 'flex', gap: 6, fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={withHairService}
                    onChange={(e) => setWithHairService(e.target.checked)}
                  />
                  With Hair Service Promo (sets nail rate to ₱300, BR4)
                </label>

                <label style={{ display: 'flex', gap: 6, fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={designReceived}
                    onChange={(e) => setDesignReceived(e.target.checked)}
                  />
                  Design Received (BR9)
                </label>
              </div>

              <div className={styles.row}>
                <div className={`${styles.col} ${styles.formGroup}`}>
                  <label htmlFor="appt-design">Design Note</label>
                  <input
                    id="appt-design"
                    type="text"
                    className={styles.input}
                    value={designNote}
                    onChange={(e) => setDesignNote(e.target.value)}
                    placeholder="e.g. Almond milky pink with bow charms"
                  />
                </div>
                <div className={`${styles.col} ${styles.formGroup}`}>
                  <label htmlFor="appt-status">Status (BR10)</label>
                  <select
                    id="appt-status"
                    className={styles.select}
                    value={status}
                    onChange={(e) => setStatus(e.target.value as AppointmentStatus)}
                  >
                    <option value="Booked">Booked</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="No-show">No-show</option>
                  </select>
                </div>
              </div>

              <div className={styles.box} style={{ marginTop: 6 }}>
                <strong>Calculated Summary:</strong> Duration: {computedPreview.totalHours} hrs (+30m
                prep buffer) | Total Due: ₱{computedPreview.totalDue}
              </div>

              {formError ? (
                <div className={`${styles.alertBox} ${styles.alertError}`} style={{ marginBottom: 10 }}>
                  <span>{formError}</span>
                </div>
              ) : null}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className={styles.btn} onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.btnPrimary}>
                  Save Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
