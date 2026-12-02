import { useMemo, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  useStore,
  type AppointmentRow,
  type AppointmentStatus,
  type BookingSource,
} from '../../context/StoreContext';
import styles from './BookingsPhase2.module.css';

type CalendarMode = 'Daily' | 'Weekly' | 'Monthly';

const HOURS = Array.from({ length: 13 }, (_, i) => i + 8); // 08:00 AM - 08:00 PM
const ROW_HEIGHT = 64; // 64px per hour so 30-min Prep Buffer + text never clip
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const ALL_STATUSES: AppointmentStatus[] = ['Booked', 'Completed', 'Cancelled', 'No-show'];
const ALL_SOURCES: BookingSource[] = ['Instagram', 'Social Media', 'In Person'];

function formatHourLabel(hour24: number): string {
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(h12).padStart(2, '0')} ${suffix}`;
}

function getMonthDays(year: number, monthIndex: number) {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: Array<{ iso: string; day: number; inMonth: boolean }> = [];
  for (let i = 0; i < firstDay; i += 1) {
    cells.push({ iso: `prev-${i}`, day: 0, inMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    const iso = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ iso, day: d, inMonth: true });
  }
  return cells;
}

function getWeekDates(anchorIso: string): string[] {
  const base = new Date(`${anchorIso}T12:00:00`);
  const day = base.getDay();
  const sunday = new Date(base);
  sunday.setDate(base.getDate() - day);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    return d.toISOString().slice(0, 10);
  });
}

function computeEndTime(dateIso: string, startTime: string, hours: number): string {
  const d = new Date(`${dateIso}T${startTime}:00`);
  d.setMinutes(d.getMinutes() + Math.round(hours * 60));
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function BookingsPhase2() {
  const {
    appointments,
    appointmentServices,
    customers,
    services,
    saveAppointment,
    updateAppointmentStatus,
    deleteAppointment,
    getAppointmentTotal,
    getAppointmentPaid,
  } = useStore();

  const [mode, setMode] = useState<CalendarMode>('Weekly');
  const [focusDate, setFocusDate] = useState('2026-12-02');
  const [statusFilters, setStatusFilters] = useState<AppointmentStatus[]>([
    'Booked',
    'Completed',
    'Cancelled',
    'No-show',
  ]);
  const [sourceFilters, setSourceFilters] = useState<BookingSource[]>([
    'Instagram',
    'Social Media',
    'In Person',
  ]);
  const [hairOnly, setHairOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [ratesOpen, setRatesOpen] = useState(false);

  // + New Booking Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | undefined>(undefined);
  const [customerId, setCustomerId] = useState<number>(customers[0]?.CustomerID ?? 1);
  const [modalDate, setModalDate] = useState('2026-12-02');
  const [modalTime, setModalTime] = useState('17:00');
  const [bookingSource, setBookingSource] = useState<BookingSource>('Instagram');
  const [withHairService, setWithHairService] = useState(false);
  const [designNote, setDesignNote] = useState('');
  const [designReceived, setDesignReceived] = useState(false);
  const [inspoImageUrl, setInspoImageUrl] = useState<string | undefined>(undefined);
  const [inspoFileName, setInspoFileName] = useState<string | undefined>(undefined);
  const [inspoFileSize, setInspoFileSize] = useState<string>('');
  const [customTimeOpen, setCustomTimeOpen] = useState(false);
  const [previewInspoUrl, setPreviewInspoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<AppointmentStatus>('Booked');
  const [selectedServiceIds, setSelectedServiceIds] = useState<number[]>([1]);
  const [formError, setFormError] = useState('');
  const [shakeModal, setShakeModal] = useState(false);

  // Cursor-Hover Frosted iOS Popover + Quick Inline Editing
  const [hoveredAppt, setHoveredAppt] = useState<{
    appt: AppointmentRow;
    top: number;
    left: number;
    pinned: boolean;
  } | null>(null);
  const [inlineNote, setInlineNote] = useState('');
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const focusYear = Number(focusDate.slice(0, 4));
  const focusMonth = Number(focusDate.slice(5, 7)) - 1;
  const monthCells = useMemo(() => getMonthDays(focusYear, focusMonth), [focusYear, focusMonth]);
  const monthLabel = new Date(`${focusDate}T12:00:00`).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const focusDayHeader = new Date(`${focusDate}T12:00:00`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const visibleDays = useMemo(
    () => (mode === 'Daily' ? [focusDate] : getWeekDates(focusDate)),
    [mode, focusDate]
  );

  const filteredAppointments = useMemo(
    () =>
      appointments.filter(
        (a) =>
          statusFilters.includes(a.Status) &&
          sourceFilters.includes(a.BookingSource) &&
          (!hairOnly || a.WithHairService)
      ),
    [appointments, statusFilters, sourceFilters, hairOnly]
  );

  const nextSet = useMemo(
    () =>
      [...appointments]
        .filter((a) => a.Status === 'Booked')
        .sort((a, b) => a.ApptDateTime.localeCompare(b.ApptDateTime))[0],
    [appointments]
  );

  const nextSetCustomer = nextSet
    ? customers.find((c) => c.CustomerID === nextSet.CustomerID)
    : undefined;

  const modalDurationHours = useMemo(() => {
    const sum = selectedServiceIds.reduce((acc, sid) => {
      const svc = services.find((s) => s.ServiceID === sid);
      return acc + (svc?.DurationHours ?? 1);
    }, 0);
    return Math.max(1, sum);
  }, [selectedServiceIds, services]);

  const modalTotal = useMemo(() => {
    return selectedServiceIds.reduce((acc, sid) => {
      const svc = services.find((s) => s.ServiceID === sid);
      if (!svc) return acc;
      return acc + (withHairService ? 300 : svc.Price);
    }, 0);
  }, [selectedServiceIds, services, withHairService]);

  const modalEndTime = useMemo(
    () => computeEndTime(modalDate, modalTime, modalDurationHours),
    [modalDate, modalTime, modalDurationHours]
  );

  // Live BR8 30-min prep overlap check
  const br8OverlapError = useMemo(() => {
    if (status !== 'Booked') return '';
    const startMs = new Date(`${modalDate}T${modalTime}:00`).getTime();
    const endMs = new Date(`${modalDate}T${modalEndTime}:00`).getTime();
    const bufferMs = 30 * 60 * 1000;
    const conflict = appointments.find((a) => {
      if (a.AppointmentID === editingId || a.Status !== 'Booked') return false;
      const aStart = new Date(a.ApptDateTime).getTime();
      const aEnd = new Date(a.ApptEndTime).getTime();
      return startMs < aEnd + bufferMs && endMs + bufferMs > aStart;
    });
    if (!conflict) return '';
    const conflictCust = customers.find((c) => c.CustomerID === conflict.CustomerID);
    return `BR8 Conflict: Overlaps ${conflictCust?.FullName ?? 'existing set'} (${conflict.ApptDateTime.slice(11, 16)}–${conflict.ApptEndTime.slice(11, 16)}) + 30m prep.`;
  }, [appointments, customers, editingId, modalDate, modalEndTime, modalTime, status]);

  const shiftFocus = (deltaDays: number) => {
    const d = new Date(`${focusDate}T12:00:00`);
    d.setDate(d.getDate() + deltaDays);
    setFocusDate(d.toISOString().slice(0, 10));
  };

  const openNewModal = () => {
    setEditingId(undefined);
    setCustomerId(customers[0]?.CustomerID ?? 1);
    setModalDate(focusDate);
    setModalTime('17:00');
    setBookingSource('Instagram');
    setWithHairService(false);
    setDesignNote('');
    setDesignReceived(false);
    setInspoImageUrl(undefined);
    setInspoFileName(undefined);
    setInspoFileSize('');
    setCustomTimeOpen(false);
    setStatus('Booked');
    setSelectedServiceIds([services[0]?.ServiceID ?? 1]);
    setFormError('');
    setModalOpen(true);
  };

  const toggleService = (sid: number) => {
    setSelectedServiceIds((prev) =>
      prev.includes(sid) ? (prev.length > 1 ? prev.filter((id) => id !== sid) : prev) : [...prev, sid]
    );
  };

  const handleInspoFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setInspoImageUrl(reader.result);
        setInspoFileName(file.name);
        setInspoFileSize(`${Math.max(1, Math.round(file.size / 1024))} KB`);
        setDesignReceived(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBooking = (e: FormEvent) => {
    e.preventDefault();
    const res = saveAppointment({
      AppointmentID: editingId,
      CustomerID: customerId,
      ApptDateTime: `${modalDate}T${modalTime}`,
      BookingSource: bookingSource,
      WithHairService: withHairService,
      DesignNote: designNote,
      DesignReceived: Boolean(inspoImageUrl) || designReceived,
      InspoImageUrl: inspoImageUrl,
      InspoFileName: inspoFileName,
      Status: status,
      ServiceIDs: selectedServiceIds,
    });
    if (!res.ok) {
      setFormError(res.error ?? 'Could not save appointment.');
      setShakeModal(true);
      setTimeout(() => setShakeModal(false), 260);
      return;
    }
    setModalOpen(false);
  };

  const openEditModal = (appt: AppointmentRow) => {
    setEditingId(appt.AppointmentID);
    setCustomerId(appt.CustomerID);
    setModalDate(appt.ApptDateTime.slice(0, 10));
    setModalTime(appt.ApptDateTime.slice(11, 16));
    setBookingSource(appt.BookingSource);
    setWithHairService(appt.WithHairService);
    setDesignNote(appt.DesignNote);
    setDesignReceived(appt.DesignReceived);
    setInspoImageUrl(appt.InspoImageUrl);
    setInspoFileName(appt.InspoFileName);
    setInspoFileSize(appt.InspoImageUrl ? 'Saved' : '');
    setCustomTimeOpen(false);
    setStatus(appt.Status);
    const sids = appointmentServices
      .filter((as) => as.AppointmentID === appt.AppointmentID)
      .map((as) => as.ServiceID);
    setSelectedServiceIds(sids.length > 0 ? sids : [services[0]?.ServiceID ?? 1]);
    setFormError('');
    setHoveredAppt(null);
    setModalOpen(true);
  };

  const openPopoverFor = (appt: AppointmentRow, rect: DOMRect, pinned: boolean) => {
    const left = Math.min(window.innerWidth - 326, Math.max(16, rect.right + 10));
    const top = Math.min(window.innerHeight - 380, Math.max(16, rect.top));
    setInlineNote(appt.DesignNote);
    setHoveredAppt({ appt, top, left, pinned });
  };

  const handleBlockMouseEnter = (appt: AppointmentRow, el: HTMLElement) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    if (hoveredAppt?.pinned) return;
    const rect = el.getBoundingClientRect();
    hoverTimerRef.current = setTimeout(() => {
      openPopoverFor(appt, rect, false);
    }, 120);
  };

  const handleBlockMouseLeave = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    if (hoveredAppt?.pinned) return;
    closeTimerRef.current = setTimeout(() => {
      setHoveredAppt((cur) => (cur?.pinned ? cur : null));
    }, 180);
  };

  const commitInlineDesignUpdate = (
    appt: AppointmentRow,
    patch: { DesignReceived?: boolean; DesignNote?: string }
  ) => {
    const sids = appointmentServices
      .filter((as) => as.AppointmentID === appt.AppointmentID)
      .map((as) => as.ServiceID);
    const nextReceived = patch.DesignReceived ?? appt.DesignReceived;
    const nextNote = patch.DesignNote ?? appt.DesignNote;
    saveAppointment({
      AppointmentID: appt.AppointmentID,
      CustomerID: appt.CustomerID,
      ApptDateTime: appt.ApptDateTime,
      BookingSource: appt.BookingSource,
      WithHairService: appt.WithHairService,
      DesignNote: nextNote,
      DesignReceived: nextReceived,
      Status: appt.Status,
      ServiceIDs: sids.length > 0 ? sids : [1],
    });
    setHoveredAppt((cur) =>
      cur && cur.appt.AppointmentID === appt.AppointmentID
        ? { ...cur, appt: { ...cur.appt, DesignReceived: nextReceived, DesignNote: nextNote } }
        : cur
    );
  };

  return (
    <div className={styles.bookingsLayout}>
      {/* Left 268px Sidebar — Pure #FFFFFF Cards */}
      <aside className={styles.sidebar}>
        {/* Mini Month Calendar */}
        <div className={styles.miniCalCard}>
          <div className={styles.miniCalHeader}>
            <span>{monthLabel}</span>
            <div className={styles.miniCalNav}>
              <button type="button" className={styles.iconBtn} onClick={() => shiftFocus(-30)} aria-label="Previous month">
                <ChevronLeft size={14} strokeWidth={1.5} />
              </button>
              <button type="button" className={styles.iconBtn} onClick={() => shiftFocus(30)} aria-label="Next month">
                <ChevronRight size={14} strokeWidth={1.5} />
              </button>
            </div>
          </div>
          <div className={styles.calWeekdays}>
            {WEEKDAYS.map((w) => (
              <span key={w} className={styles.calWeekday}>
                {w.slice(0, 1)}
              </span>
            ))}
          </div>
          <div className={styles.calDays}>
            {monthCells.map((cell) =>
              cell.inMonth ? (
                <button
                  key={cell.iso}
                  type="button"
                  className={`${styles.calDayBtn} ${cell.iso === focusDate ? styles.calDaySelected : ''}`}
                  onClick={() => setFocusDate(cell.iso)}
                >
                  {cell.day}
                </button>
              ) : (
                <span key={cell.iso} className={styles.calDayMuted} />
              )
            )}
          </div>
        </div>

        {/* Next Set + 30m Prep Card — Pure #FFFFFF with 1px #E4E7EC */}
        <div className={styles.nextSetCard}>
          <span className={styles.nextSetEyebrow}>Next Set Reminder</span>
          {nextSet ? (
            <>
              <div className={styles.nextSetTitle}>{nextSetCustomer?.FullName ?? 'Booked Client'}</div>
              <div className={styles.nextSetSub}>
                <Clock size={13} strokeWidth={1.5} />
                <span>
                  {nextSet.ApptDateTime.slice(11, 16)} – {nextSet.ApptEndTime.slice(11, 16)}
                </span>
              </div>
              <div className={styles.nextSetFooter}>
                <span className={styles.nextSetTag}>30m Prep</span>
                <div className={styles.nextSetActions}>
                  <button
                    type="button"
                    className={styles.circleActionBtn}
                    onClick={() => updateAppointmentStatus(nextSet.AppointmentID, 'Cancelled')}
                    aria-label="Cancel next appointment"
                    title="Cancel"
                  >
                    <X size={14} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    className={`${styles.circleActionBtn} ${styles.circleActionPrimary}`}
                    onClick={() => updateAppointmentStatus(nextSet.AppointmentID, 'Completed')}
                    aria-label="Complete next appointment"
                    title="Complete"
                  >
                    <Check size={14} strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className={styles.nextSetSub}>No upcoming booked sets.</div>
          )}
        </div>

        {/* Collapsible Filters */}
        <div className={styles.collapseCard}>
          <button
            type="button"
            className={styles.collapseToggle}
            onClick={() => setFiltersOpen((o) => !o)}
          >
            <span>Filters</span>
            {filtersOpen ? <ChevronUp size={15} strokeWidth={1.5} /> : <ChevronDown size={15} strokeWidth={1.5} />}
          </button>
          {filtersOpen ? (
            <div className={styles.filterList}>
              {ALL_STATUSES.map((st) => (
                <label key={st} className={styles.checkRow}>
                  <input
                    type="checkbox"
                    checked={statusFilters.includes(st)}
                    onChange={() =>
                      setStatusFilters((prev) =>
                        prev.includes(st) ? prev.filter((x) => x !== st) : [...prev, st]
                      )
                    }
                  />
                  <span>{st}</span>
                </label>
              ))}
              {ALL_SOURCES.map((src) => (
                <label key={src} className={styles.checkRow}>
                  <input
                    type="checkbox"
                    checked={sourceFilters.includes(src)}
                    onChange={() =>
                      setSourceFilters((prev) =>
                        prev.includes(src) ? prev.filter((x) => x !== src) : [...prev, src]
                      )
                    }
                  />
                  <span>{src}</span>
                </label>
              ))}
              <label className={styles.checkRow}>
                <input
                  type="checkbox"
                  checked={hairOnly}
                  onChange={(e) => setHairOnly(e.target.checked)}
                />
                <span>With Hair Service</span>
              </label>
            </div>
          ) : null}
        </div>

        {/* Collapsible Service Rates */}
        <div className={styles.collapseCard}>
          <button
            type="button"
            className={styles.collapseToggle}
            onClick={() => setRatesOpen((o) => !o)}
          >
            <span>Service Rates</span>
            {ratesOpen ? <ChevronUp size={15} strokeWidth={1.5} /> : <ChevronDown size={15} strokeWidth={1.5} />}
          </button>
          {ratesOpen ? (
            <div className={styles.filterList}>
              {services.map((s) => (
                <div key={s.ServiceID} className={styles.rateRow}>
                  <span>{s.ServiceName}</span>
                  <span className={styles.ratePrice}>₱{s.Price}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </aside>

      {/* Main Right Calendar Grid — Pure #FFFFFF */}
      <section className={styles.calendarCard}>
        <div className={styles.calToolbar}>
          <div className={styles.calDateNav}>
            <button type="button" className={styles.iconBtn} onClick={() => shiftFocus(-7)} aria-label="Previous week">
              <ChevronLeft size={15} strokeWidth={1.5} />
            </button>
            <h1 className={styles.calMonthTitle}>{focusDayHeader}</h1>
            <button type="button" className={styles.iconBtn} onClick={() => shiftFocus(7)} aria-label="Next week">
              <ChevronRight size={15} strokeWidth={1.5} />
            </button>
          </div>

          <div className={styles.calRightTools}>
            <div className={styles.segmentedPill} role="group" aria-label="Calendar view mode">
              {(['Daily', 'Weekly', 'Monthly'] as CalendarMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`${styles.segBtn} ${mode === m ? styles.segBtnActive : ''}`}
                  onClick={() => setMode(m)}
                >
                  {m}
                </button>
              ))}
            </div>
            <button type="button" className={styles.newBookingBtn} onClick={openNewModal}>
              <Plus size={15} strokeWidth={1.75} /> New Booking
            </button>
          </div>
        </div>

        {mode === 'Monthly' ? (
          <div className={styles.monthGrid}>
            {monthCells
              .filter((c) => c.inMonth)
              .map((cell) => {
                const dayAppts = filteredAppointments.filter((a) =>
                  a.ApptDateTime.startsWith(cell.iso)
                );
                return (
                  <div key={cell.iso} className={styles.monthCell}>
                    <strong className="tabular" style={{ fontSize: 12 }}>
                      {cell.day}
                    </strong>
                    {dayAppts.map((a) => {
                      const c = customers.find((cu) => cu.CustomerID === a.CustomerID);
                      return (
                        <button
                          key={a.AppointmentID}
                          type="button"
                          className={styles.tagChip}
                          onClick={() => openEditModal(a)}
                        >
                          {a.ApptDateTime.slice(11, 16)} {c?.FullName.split(' ')[0]}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
          </div>
        ) : (
          <div className={styles.gridScroll}>
            <div className={styles.timeGrid}>
              <div
                className={styles.gridHead}
                style={{ gridTemplateColumns: `64px repeat(${visibleDays.length}, minmax(0, 1fr))` }}
              >
                <div className={styles.tzCell}>GMT+08</div>
                {visibleDays.map((iso) => {
                  const d = new Date(`${iso}T12:00:00`);
                  const dayLong = d.toLocaleDateString('en-US', { weekday: 'long' });
                  const isSelected = iso === focusDate;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setFocusDate(iso)}
                      className={`${styles.dayHeadCard} ${isSelected ? styles.dayHeadActive : ''}`}
                    >
                      <span className={styles.dayHeadName}>{dayLong}</span>
                      <span className={styles.dayHeadNum}>{iso.slice(8)}</span>
                    </button>
                  );
                })}
              </div>

              <div
                className={styles.gridBody}
                style={{ gridTemplateColumns: `64px repeat(${visibleDays.length}, minmax(0, 1fr))` }}
              >
                <div className={styles.timeAxis}>
                  {HOURS.map((h) => (
                    <div key={h} className={styles.timeSlotLabel}>
                      {formatHourLabel(h)}
                    </div>
                  ))}
                </div>

                {visibleDays.map((iso) => {
                  const dayAppts = filteredAppointments.filter((a) => a.ApptDateTime.startsWith(iso));
                  return (
                    <div key={iso} className={styles.dayCol} style={{ height: HOURS.length * ROW_HEIGHT }}>
                      {dayAppts.map((appt) => {
                        const startH = Number(appt.ApptDateTime.slice(11, 13));
                        const startM = Number(appt.ApptDateTime.slice(14, 16));
                        const endH = Number(appt.ApptEndTime.slice(11, 13));
                        const endM = Number(appt.ApptEndTime.slice(14, 16));
                        const topPx = Math.max(0, (startH - 8 + startM / 60) * ROW_HEIGHT - 20);
                        const durPx = Math.max(98, (endH + endM / 60 - (startH + startM / 60)) * ROW_HEIGHT + 20);
                        const cust = customers.find((c) => c.CustomerID === appt.CustomerID);
                        const total = getAppointmentTotal(appt.AppointmentID);
                        const paid = getAppointmentPaid(appt.AppointmentID);
                        const isPinned =
                          hoveredAppt?.appt.AppointmentID === appt.AppointmentID && hoveredAppt.pinned;
                        const statusDotColor =
                          appt.Status === 'Completed'
                            ? '#22C55E'
                            : appt.Status === 'Cancelled' || appt.Status === 'No-show'
                              ? '#E5484D'
                              : '#0B101B';

                        return (
                          <div
                            key={appt.AppointmentID}
                            className={styles.apptSlotWrap}
                            style={{ top: topPx, height: durPx }}
                            onMouseEnter={(e) => handleBlockMouseEnter(appt, e.currentTarget)}
                            onMouseLeave={handleBlockMouseLeave}
                          >
                            <div className={styles.prepStrip}>30m prep</div>
                            <div
                              className={`${styles.apptBlock} ${isPinned ? styles.apptBlockPinned : ''}`}
                              onClick={(e) =>
                                openPopoverFor(appt, e.currentTarget.getBoundingClientRect(), true)
                              }
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  openPopoverFor(appt, e.currentTarget.getBoundingClientRect(), true);
                                }
                              }}
                            >
                              <div className={styles.apptNameRow}>
                                <span
                                  className={styles.statusDotInline}
                                  style={{ backgroundColor: statusDotColor }}
                                  title={appt.Status}
                                />
                                <div className={styles.apptBlockClient}>
                                  {cust?.FullName ?? 'Client'}
                                </div>
                              </div>
                              <div className={styles.apptBlockTime}>
                                {appt.ApptDateTime.slice(11, 16)}–{appt.ApptEndTime.slice(11, 16)} • ₱
                                {paid}/{total}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Cursor-Hover Frosted iOS Popover + Quick Inline Editing (21131.jpg) */}
      {hoveredAppt ? (() => {
        const appt =
          appointments.find((a) => a.AppointmentID === hoveredAppt.appt.AppointmentID) ??
          hoveredAppt.appt;
        const cust = customers.find((c) => c.CustomerID === appt.CustomerID);
        const hasAllergy = Boolean(cust && cust.Allergies.toLowerCase() !== 'none');
        const items = appointmentServices.filter((as) => as.AppointmentID === appt.AppointmentID);

        return (
          <div
            className={styles.iosHoverPopover}
            style={{ top: hoveredAppt.top, left: hoveredAppt.left }}
            onMouseEnter={() => {
              if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
            }}
            onMouseLeave={handleBlockMouseLeave}
          >
            <div className={styles.popHeader}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <div className={styles.popAvatar}>
                  {(cust?.FullName ?? 'C')
                    .split(' ')
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join('')}
                </div>
                <div>
                  <div className={styles.popName}>{cust?.FullName ?? 'Client'}</div>
                  <div className={styles.popSub}>
                    {cust?.ContactNo || 'No phone'} • {cust?.Address}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => setHoveredAppt(null)}
                aria-label="Close detail popover"
              >
                <X size={13} />
              </button>
            </div>

            {hasAllergy ? (
              <span className={styles.allergyPill}>Allergy: {cust?.Allergies}</span>
            ) : null}

            {appt.InspoImageUrl ? (
              <button
                type="button"
                className={styles.inspoPreviewCard}
                style={{ width: '100%', cursor: 'pointer', textAlign: 'left' }}
                onClick={() => setPreviewInspoUrl(appt.InspoImageUrl ?? null)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img
                    src={appt.InspoImageUrl}
                    alt={appt.InspoFileName ?? 'Client inspo'}
                    className={styles.inspoThumb}
                  />
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#0B101B' }}>
                      {appt.InspoFileName || 'Client Nail Inspo'}
                    </div>
                    <div style={{ fontSize: 11, color: '#667085' }}>Click to view full size</div>
                  </div>
                </div>
                <ArrowUpRight size={14} color="#667085" />
              </button>
            ) : null}

            <div className={styles.timelineList}>
              <div className={styles.timelineItem}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#667085' }}>
                  <span className={styles.timelineDot} style={{ backgroundColor: '#98A2B3' }} />
                  Prep Buffer (BR8)
                </span>
                <span className="tabular" style={{ color: '#667085' }}>
                  30m
                </span>
              </div>
              {items.map((item) => {
                const svc = services.find((s) => s.ServiceID === item.ServiceID);
                return (
                  <div key={`${item.AppointmentID}-${item.ServiceID}`} className={styles.timelineItem}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                      <span className={styles.timelineDot} />
                      {svc?.ServiceName ?? `Service #${item.ServiceID}`}
                    </span>
                    <span className="tabular" style={{ fontWeight: 600 }}>
                      {svc?.DurationHours ?? 1}h • ₱{item.UnitPrice}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className={styles.statusSegment}>
              {ALL_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`${styles.statusSegBtn} ${appt.Status === st ? styles.statusSegBtnActive : ''}`}
                  onClick={() => updateAppointmentStatus(appt.AppointmentID, st)}
                >
                  {st}
                </button>
              ))}
            </div>

            <div
              className={styles.iosToggleRow}
              onClick={() =>
                commitInlineDesignUpdate(appt, { DesignReceived: !appt.DesignReceived })
              }
            >
              <span style={{ fontSize: 12, fontWeight: 600 }}>Design Received (BR9)</span>
              <button
                type="button"
                role="switch"
                aria-checked={appt.DesignReceived}
                className={`${styles.iosSwitch} ${appt.DesignReceived ? styles.iosSwitchOn : ''}`}
              >
                <span className={styles.iosKnob} />
              </button>
            </div>

            <input
              type="text"
              className={styles.input}
              style={{ height: 34, fontSize: 12 }}
              placeholder="Design note (Enter or blur to save)"
              value={inlineNote}
              onChange={(e) => setInlineNote(e.target.value)}
              onBlur={() => {
                if (inlineNote !== appt.DesignNote) {
                  commitInlineDesignUpdate(appt, { DesignNote: inlineNote });
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  commitInlineDesignUpdate(appt, { DesignNote: inlineNote });
                }
              }}
            />

            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button
                type="button"
                className={styles.embossFullBtn}
                style={{ flex: 1 }}
                onClick={() => openEditModal(appt)}
              >
                Edit Booking <ArrowUpRight size={14} />
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = deleteAppointment(appt.AppointmentID);
                  if (res.ok) setHoveredAppt(null);
                }}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  border: '1px solid #FECACA',
                  backgroundColor: '#FEF2F2',
                  color: '#E5484D',
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
                aria-label="Delete appointment"
                title="Delete Appointment"
              >
                <Trash2 size={15} strokeWidth={2} />
              </button>
            </div>
          </div>
        );
      })() : null}

      {/* + New Booking Modal — 1:1 Reference Layout */}
      {modalOpen ? (
        <div className={styles.backdrop} onClick={() => setModalOpen(false)}>
          <div
            className={`${styles.modalCard} ${shakeModal ? styles.shake : ''}`}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-appt-title"
          >
            <div className={styles.modalHeader}>
              <div className={styles.modalHeaderLeft}>
                <div className={styles.clockBadge}>
                  <Clock size={18} strokeWidth={1.5} />
                </div>
                <div>
                  <h2 id="new-appt-title" className={styles.modalTitle}>
                    New Nail Appointment
                  </h2>
                  <p className={styles.modalSub}>
                    Auto-enforces 30-min studio prep buffer before start
                  </p>
                </div>
              </div>
              <button type="button" className={styles.iconBtn} onClick={() => setModalOpen(false)} aria-label="Close modal">
                <X size={15} strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleSaveBooking}>
              <div className={styles.modalSplitBody}>
                {/* Left: Interactive Month Calendar Picker */}
                <div className={styles.modalCalWrap}>
                  <div className={styles.modalMonthBar}>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => {
                        const d = new Date(`${modalDate}T12:00:00`);
                        d.setMonth(d.getMonth() - 1);
                        setModalDate(d.toISOString().slice(0, 10));
                      }}
                      aria-label="Previous month"
                    >
                      <ChevronLeft size={13} strokeWidth={1.5} />
                    </button>
                    <span>{monthLabel}</span>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => {
                        const d = new Date(`${modalDate}T12:00:00`);
                        d.setMonth(d.getMonth() + 1);
                        setModalDate(d.toISOString().slice(0, 10));
                      }}
                      aria-label="Next month"
                    >
                      <ChevronRight size={13} strokeWidth={1.5} />
                    </button>
                  </div>
                  <div className={styles.calWeekdays}>
                    {WEEKDAYS.map((w) => (
                      <span key={w} className={styles.calWeekday}>
                        {w.slice(0, 2).toUpperCase()}
                      </span>
                    ))}
                  </div>
                  <div className={styles.calDays}>
                    {monthCells.map((cell) =>
                      cell.inMonth ? (
                        <button
                          key={cell.iso}
                          type="button"
                          className={`${styles.calDayBtn} ${cell.iso === modalDate ? styles.calDaySelected : ''}`}
                          onClick={() => setModalDate(cell.iso)}
                        >
                          {cell.day}
                        </button>
                      ) : (
                        <span key={cell.iso} className={styles.calDayMuted} />
                      )
                    )}
                  </div>
                </div>

                {/* Right: Stacked Form Inputs */}
                <div className={styles.modalFormCol}>
                  <label className={styles.fieldLabel}>
                    Customer &amp; Contact *
                    <select
                      className={styles.select}
                      value={customerId}
                      onChange={(e) => setCustomerId(Number(e.target.value))}
                    >
                      {customers.map((c) => (
                        <option key={c.CustomerID} value={c.CustomerID}>
                          {c.FullName} • {c.ContactNo || 'No phone'}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className={styles.fieldLabel}>
                    <span>Select Day *</span>
                    <div className={styles.iosDayStrip}>
                      {getWeekDates(modalDate).map((iso) => {
                        const d = new Date(`${iso}T12:00:00`);
                        const active = iso === modalDate;
                        return (
                          <button
                            key={iso}
                            type="button"
                            className={`${styles.iosDayTile} ${active ? styles.iosDayTileActive : ''}`}
                            onClick={() => setModalDate(iso)}
                          >
                            <span style={{ fontSize: 10.5, opacity: 0.72 }}>
                              {WEEKDAYS[d.getDay()]}
                            </span>
                            <strong className="tabular" style={{ fontSize: 13.5 }}>
                              {iso.slice(8)}
                            </strong>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className={styles.fieldLabel}>
                    <span>Time Slot *</span>
                    <div className={styles.iosTimeGrid}>
                      {[
                        { val: '09:00', label: '09:00 AM' },
                        { val: '10:00', label: '10:00 AM' },
                        { val: '13:30', label: '01:30 PM' },
                        { val: '15:00', label: '03:00 PM' },
                        { val: '17:00', label: '05:00 PM' },
                      ].map((slot) => (
                        <button
                          key={slot.val}
                          type="button"
                          className={`${styles.iosTimePill} ${
                            !customTimeOpen && modalTime === slot.val ? styles.iosTimePillActive : ''
                          }`}
                          onClick={() => {
                            setCustomTimeOpen(false);
                            setModalTime(slot.val);
                          }}
                        >
                          {slot.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        className={`${styles.iosTimePill} ${customTimeOpen ? styles.iosTimePillActive : ''}`}
                        onClick={() => setCustomTimeOpen((v) => !v)}
                      >
                        Custom
                      </button>
                    </div>
                    {customTimeOpen ? (
                      <input
                        type="time"
                        aria-label="Start Time"
                        className={styles.input}
                        value={modalTime}
                        onChange={(e) => setModalTime(e.target.value)}
                        required
                      />
                    ) : null}
                    <div className={styles.darkTimeBadge}>
                      <span>Start {modalTime} → End {modalEndTime}</span>
                      <span style={{ opacity: 0.72 }}>+ 30m prep (BR8)</span>
                    </div>
                  </div>

                  {br8OverlapError || formError ? (
                    <div className={styles.errorBanner}>{br8OverlapError || formError}</div>
                  ) : null}

                  <div className={styles.fieldLabel}>
                    <span>Services *</span>
                    <div className={styles.servicePills}>
                      {services.map((s) => {
                        const active = selectedServiceIds.includes(s.ServiceID);
                        return (
                          <button
                            key={s.ServiceID}
                            type="button"
                            className={`${styles.servicePill} ${active ? styles.servicePillActive : ''}`}
                            onClick={() => toggleService(s.ServiceID)}
                          >
                            {s.ServiceName} (₱{withHairService ? 300 : s.Price})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className={styles.fieldLabel}>
                    Booking Source
                    <select
                      className={styles.select}
                      value={bookingSource}
                      onChange={(e) => setBookingSource(e.target.value as BookingSource)}
                    >
                      {ALL_SOURCES.map((src) => (
                        <option key={src} value={src}>
                          {src}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className={styles.iosToggleRow} onClick={() => setWithHairService((v) => !v)}>
                    <span>With Hair Service (₱300 Promo)</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={withHairService}
                      className={`${styles.iosSwitch} ${withHairService ? styles.iosSwitchOn : ''}`}
                    >
                      <span className={styles.iosKnob} />
                    </button>
                  </div>

                  <div className={styles.fieldLabel}>
                    <span>Client Nail Inspo Photo (BR9)</span>
                    {!inspoImageUrl ? (
                      <label
                        className={styles.inspoDropzone}
                        onDragOver={(e: DragEvent<HTMLLabelElement>) => e.preventDefault()}
                        onDrop={(e: DragEvent<HTMLLabelElement>) => {
                          e.preventDefault();
                          handleInspoFile(e.dataTransfer.files?.[0]);
                        }}
                      >
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            handleInspoFile(e.target.files?.[0])
                          }
                        />
                        <div className={styles.uploadGlowCircle}>
                          <Upload size={20} strokeWidth={1.75} />
                        </div>
                        <strong style={{ fontSize: 13, color: '#0B101B' }}>
                          Drop client nail inspo pic here
                        </strong>
                        <span style={{ fontSize: 11.5, color: '#667085' }}>PNG, JPG or WEBP</span>
                      </label>
                    ) : (
                      <div className={styles.inspoPreviewCard}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img
                            src={inspoImageUrl}
                            alt={inspoFileName ?? 'Uploaded inspo'}
                            className={styles.inspoThumb}
                          />
                          <div>
                            <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0B101B' }}>
                              {inspoFileName ?? 'nail-inspo.jpg'}
                            </div>
                            <div style={{ fontSize: 11, color: '#667085' }}>
                              {inspoFileSize || 'Ready'} • Design Received (BR9)
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className={styles.iconBtn}
                          onClick={() => {
                            setInspoImageUrl(undefined);
                            setInspoFileName(undefined);
                            setInspoFileSize('');
                          }}
                          aria-label="Remove inspo photo"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className={styles.iosToggleRow} onClick={() => setDesignReceived((v) => !v)}>
                    <span>Customer design reference received</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={designReceived}
                      className={`${styles.iosSwitch} ${designReceived ? styles.iosSwitchOn : ''}`}
                    >
                      <span className={styles.iosKnob} />
                    </button>
                  </div>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <div className={styles.liveSummary}>
                  <span className={styles.liveDot} />
                  <span>
                    {modalDate} • {modalTime}–{modalEndTime} • Total ₱{modalTotal.toLocaleString()}
                  </span>
                </div>
                <div className={styles.footerBtns}>
                  <button type="button" className={styles.outlineBtn} onClick={() => setModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className={styles.saveBtn}>
                    Save Appointment
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Full-Size Inspo Photo Preview Modal */}
      {previewInspoUrl ? (
        <div className={styles.backdrop} onClick={() => setPreviewInspoUrl(null)}>
          <div
            className={styles.modalCard}
            style={{ maxWidth: 460, padding: 16, textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={previewInspoUrl}
              alt="Full-size client nail inspo"
              style={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', borderRadius: 14 }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
