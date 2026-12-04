import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDownLeft, Banknote, ChevronDown, Lock, RotateCcw, Smartphone, Wallet } from 'lucide-react';
import { StudioDatePicker } from '../../components/ui/StudioDatePicker';
import { useStore, type PaymentMethod } from '../../context/StoreContext';
import styles from './PaymentsPhase2.module.css';

type DrawerMode = 'payment' | 'refund';
type WalletCardId = 'total' | 'cash' | 'gcash';

export function PaymentsPhase2() {
  const {
    appointments,
    customers,
    payments,
    refunds,
    addPayment,
    addRefund,
    getAppointmentTotal,
    getAppointmentPaid,
    getPaymentRefunded,
  } = useStore();

  const [selectedApptId, setSelectedApptId] = useState<number>(appointments[0]?.AppointmentID ?? 101);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>('payment');

  const [payDate, setPayDate] = useState('2026-12-02');
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('GCash');

  const [paymentId, setPaymentId] = useState<number>(payments[0]?.PaymentID ?? 301);
  const [refDate, setRefDate] = useState('2026-12-02');
  const [refAmount, setRefAmount] = useState('');
  const [refMethod, setRefMethod] = useState<PaymentMethod>('GCash');
  const [refReason, setRefReason] = useState('');

  const [formError, setFormError] = useState('');
  const [shakeReceipt, setShakeReceipt] = useState(false);
  const [savingPay, setSavingPay] = useState(false);
  const [savingRef, setSavingRef] = useState(false);
  const [pinnedWallet, setPinnedWallet] = useState<WalletCardId | null>(null);
  const walletStackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [isMobileStack, setIsMobileStack] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileStack(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const activeWallet = pinnedWallet;

  useEffect(() => {
    if (!pinnedWallet || !isMobileStack) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinnedWallet(null);
      }
    };
    const onOutside = (e: MouseEvent) => {
      if (walletStackRef.current && !walletStackRef.current.contains(e.target as Node)) {
        setPinnedWallet(null);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
    };
  }, [pinnedWallet, isMobileStack]);

  const summary = useMemo(() => {
    const totalCollected = payments.reduce((s, p) => s + p.Amount, 0);
    const cashTx = payments.filter((p) => p.Method === 'Cash');
    const gcashTx = payments.filter((p) => p.Method === 'GCash');
    const cashTotal = cashTx.reduce((s, p) => s + p.Amount, 0);
    const gcashTotal = gcashTx.reduce((s, p) => s + p.Amount, 0);
    const refundedTotal = refunds.reduce((s, r) => s + r.Amount, 0);
    const totalDue = appointments.reduce((s, a) => s + getAppointmentTotal(a.AppointmentID), 0);
    const capPct = totalDue > 0 ? Math.min(100, Math.round((totalCollected / totalDue) * 100)) : 100;
    const cashShare = totalCollected > 0 ? Math.round((cashTotal / totalCollected) * 100) : 0;
    const gcashShare = totalCollected > 0 ? Math.round((gcashTotal / totalCollected) * 100) : 0;
    return {
      totalCollected,
      cashTotal,
      gcashTotal,
      refundedTotal,
      capPct,
      cashCount: cashTx.length,
      gcashCount: gcashTx.length,
      cashShare,
      gcashShare,
    };
  }, [payments, refunds, appointments, getAppointmentTotal]);

  const activityItems = useMemo(() => {
    const payEvents = payments.map((p) => {
      const appt = appointments.find((a) => a.AppointmentID === p.AppointmentID);
      const cust = customers.find((c) => c.CustomerID === appt?.CustomerID);
      return {
        id: `pay-${p.PaymentID}`,
        apptId: p.AppointmentID,
        date: p.PaymentDate,
        title: `${cust?.FullName ?? `Appt #${p.AppointmentID}`}`,
        sub: `${p.Method} Payment • #${p.PaymentID}`,
        amount: `+₱${p.Amount.toLocaleString()}`,
        kind: p.Method === 'GCash' ? ('gcash' as const) : ('cash' as const),
      };
    });
    const refEvents = refunds.map((r) => ({
      id: `ref-${r.RefundID}`,
      apptId: payments.find((p) => p.PaymentID === r.PaymentID)?.AppointmentID ?? selectedApptId,
      date: r.RefundDate,
      title: `Refund #${r.RefundID}`,
      sub: `${r.Method} • ${r.Reason}`,
      amount: `−₱${r.Amount.toLocaleString()}`,
      kind: 'refund' as const,
    }));
    return [...payEvents, ...refEvents].sort((a, b) => b.date.localeCompare(a.date));
  }, [payments, refunds, appointments, customers, selectedApptId]);

  const selectedAppt =
    appointments.find((a) => a.AppointmentID === selectedApptId) ?? appointments[0];
  const selectedCustomer = selectedAppt
    ? customers.find((c) => c.CustomerID === selectedAppt.CustomerID)
    : undefined;
  const selectedTotal = selectedAppt ? getAppointmentTotal(selectedAppt.AppointmentID) : 0;
  const selectedPaid = selectedAppt ? getAppointmentPaid(selectedAppt.AppointmentID) : 0;

  const triggerShake = (msg: string) => {
    setFormError(msg);
    setShakeReceipt(true);
    setTimeout(() => setShakeReceipt(false), 260);
  };

  const handlePayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedAppt || savingPay) return;
    setSavingPay(true);
    try {
      const res = await addPayment({
        AppointmentID: selectedAppt.AppointmentID,
        PaymentDate: payDate,
        Amount: Number(payAmount),
        Method: payMethod,
      });
      if (!res.ok) {
        triggerShake(res.error ?? 'The amount exceeds the remaining balance.');
        return;
      }
      setFormError('');
      setPayAmount('');
    } finally {
      setSavingPay(false);
    }
  };

  const handleRefund = async (e: FormEvent) => {
    e.preventDefault();
    if (savingRef) return;
    setSavingRef(true);
    try {
      const res = await addRefund({
        PaymentID: paymentId,
        RefundDate: refDate,
        Amount: Number(refAmount),
        Method: refMethod,
        Reason: refReason,
      });
      if (!res.ok) {
        triggerShake(res.error ?? 'Refund exceeds original payment or is missing a reason.');
        return;
      }
      setFormError('');
      setRefAmount('');
      setRefReason('');
    } finally {
      setSavingRef(false);
    }
  };

  const togglePin = (id: WalletCardId) => {
    setPinnedWallet((cur) => (cur === id ? null : id));
  };

  return (
    <div className={styles.wrap}>
      {isMobileStack ? (
        /* Mobile-only (< 768px): Apple Wallet Interactive Overlapping Card Stack */
        <div ref={walletStackRef} className={styles.walletStack}>
          <div className={styles.walletStackHeader}>
            <span className={styles.walletStackHint}>
              Studio Wallet • {activeWallet ? 'Tap card or Collapse to close' : 'Tap a card to inspect'}
            </span>
            {activeWallet ? (
              <button
                type="button"
                className={styles.walletCollapseBtn}
                onClick={() => setPinnedWallet(null)}
              >
                Collapse
              </button>
            ) : null}
          </div>

          {/* Mobile Card 1: Total Collected */}
          <motion.section
            layout={!reducedMotion}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={`${styles.walletPass} ${styles.collectionPass} ${
              activeWallet === 'total' ? styles.walletPassExpanded : ''
            }`}
            onClick={() => togglePin('total')}
            role="button"
            tabIndex={0}
            aria-expanded={activeWallet === 'total'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                togglePin('total');
              }
            }}
          >
            <div className={styles.passHeaderRow}>
              <span className={styles.passTitleGroup}>
                <Wallet size={16} strokeWidth={1.8} />
                <span>Total Collected</span>
              </span>
              <span className={styles.passHeaderRight}>
                <strong className="tabular">₱{summary.totalCollected.toLocaleString()}</strong>
                <ChevronDown
                  size={15}
                  style={{
                    transform: activeWallet === 'total' ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 180ms ease',
                  }}
                />
              </span>
            </div>

            {activeWallet === 'total' ? (
              <div className={styles.passBody}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
                  <div className={styles.heroCollected}>₱{summary.totalCollected.toLocaleString()}</div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: 11, color: '#52525B' }}>Refunded</span>
                    <div className="tabular" style={{ fontSize: 17, fontWeight: 700, color: '#111111' }}>
                      ₱{summary.refundedTotal.toLocaleString()}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span style={{ color: '#52525B' }}>Collection Progress ({payments.length} transactions)</span>
                    <strong className="tabular">{summary.capPct}%</strong>
                  </div>
                  <div className={styles.stripedTrack}>
                    <div className={styles.stripedFill} style={{ width: `${summary.capPct}%` }} />
                  </div>
                </div>
              </div>
            ) : null}
          </motion.section>

          {/* Mobile Card 2: Cash Drawer */}
          <motion.section
            layout={!reducedMotion}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={`${styles.walletPass} ${styles.darkWalletPass} ${
              activeWallet === 'cash' ? styles.walletPassExpanded : ''
            }`}
            onClick={() => togglePin('cash')}
            role="button"
            tabIndex={0}
            aria-expanded={activeWallet === 'cash'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                togglePin('cash');
              }
            }}
          >
            <div className={styles.passHeaderRow}>
              <span className={styles.passTitleGroup}>
                <Banknote size={16} strokeWidth={1.8} />
                <span>Cash Drawer</span>
              </span>
              <span className={styles.passHeaderRight}>
                <strong className="tabular">₱{summary.cashTotal.toLocaleString()}</strong>
                <ChevronDown
                  size={15}
                  style={{
                    transform: activeWallet === 'cash' ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 180ms ease',
                  }}
                />
              </span>
            </div>

            {activeWallet === 'cash' ? (
              <div className={styles.passBodyDark}>
                <div className={styles.pocketAmount}>₱{summary.cashTotal.toLocaleString()}</div>
                <div className={styles.passMetaLine}>
                  <span>{summary.cashCount} cash payment{summary.cashCount === 1 ? '' : 's'}</span>
                  <span className="tabular">{summary.cashShare}% of collections</span>
                </div>
              </div>
            ) : null}
          </motion.section>

          {/* Mobile Card 3: GCash Wallet */}
          <motion.section
            layout={!reducedMotion}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={`${styles.walletPass} ${styles.gcashWalletPass} ${
              activeWallet === 'gcash' ? styles.walletPassExpanded : ''
            }`}
            onClick={() => togglePin('gcash')}
            role="button"
            tabIndex={0}
            aria-expanded={activeWallet === 'gcash'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                togglePin('gcash');
              }
            }}
          >
            <div className={styles.passHeaderRow}>
              <span className={styles.passTitleGroup}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="11" fill="#FFFFFF" fillOpacity="0.2" />
                  <path
                    d="M15.8 11.4H12v2.1h2.1c-.3 1.2-1.2 1.9-2.5 1.9-1.7 0-2.9-1.3-2.9-3.4s1.2-3.4 2.9-3.4c.9 0 1.6.4 2.1 1l1.6-1.5C14.4 7.1 13.1 6.5 11.6 6.5 8.5 6.5 6.3 8.8 6.3 12s2.2 5.5 5.3 5.5c3.1 0 5.1-2.1 5.1-5.1 0-.4 0-.7-.1-1h-.8Z"
                    fill="#FFFFFF"
                  />
                </svg>
                <span>GCash Wallet</span>
              </span>
              <span className={styles.passHeaderRight}>
                <strong className="tabular">₱{summary.gcashTotal.toLocaleString()}</strong>
                <ChevronDown
                  size={15}
                  style={{
                    transform: activeWallet === 'gcash' ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 180ms ease',
                  }}
                />
              </span>
            </div>

            {activeWallet === 'gcash' ? (
              <div className={styles.passBodyDark}>
                <div className={styles.pocketAmount}>₱{summary.gcashTotal.toLocaleString()}</div>
                <div className={styles.passMetaLine}>
                  <span>Digital Collected (Manual Record) • {summary.gcashCount} tx</span>
                  <span className="tabular">{summary.gcashShare}% of collections</span>
                </div>
              </div>
            ) : null}
          </motion.section>
        </div>
      ) : (
        /* Desktop (>= 1024px) & Tablet (768px–1023px): Side-by-Side Non-Overlapping Cards */
        <div className={styles.upperWalletGrid}>
          {/* Cash Drawer */}
          <section className={styles.darkWalletCard} aria-label="Cash Drawer">
            <div className={styles.walletCardTop}>
              <span className={styles.passTitleGroup}>
                <Banknote size={17} strokeWidth={1.8} />
                <span>Cash Drawer</span>
              </span>
              <span className={`${styles.walletSharePill} tabular`}>{summary.cashShare}% share</span>
            </div>
            <div className={styles.pocketAmount}>₱{summary.cashTotal.toLocaleString()}</div>
            <div className={styles.passMetaLine}>
              <span>{summary.cashCount} cash payment{summary.cashCount === 1 ? '' : 's'}</span>
              <span>Physical drawer</span>
            </div>
          </section>

          {/* GCash Wallet */}
          <section className={styles.gcashWalletCard} aria-label="GCash Wallet">
            <div className={styles.walletCardTop}>
              <span className={styles.passTitleGroup}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="11" fill="#FFFFFF" fillOpacity="0.2" />
                  <path
                    d="M15.8 11.4H12v2.1h2.1c-.3 1.2-1.2 1.9-2.5 1.9-1.7 0-2.9-1.3-2.9-3.4s1.2-3.4 2.9-3.4c.9 0 1.6.4 2.1 1l1.6-1.5C14.4 7.1 13.1 6.5 11.6 6.5 8.5 6.5 6.3 8.8 6.3 12s2.2 5.5 5.3 5.5c3.1 0 5.1-2.1 5.1-5.1 0-.4 0-.7-.1-1h-.8Z"
                    fill="#FFFFFF"
                  />
                </svg>
                <span>GCash Wallet</span>
              </span>
              <span className={`${styles.walletSharePill} tabular`}>{summary.gcashShare}% share</span>
            </div>
            <div className={styles.pocketAmount}>₱{summary.gcashTotal.toLocaleString()}</div>
            <div className={styles.passMetaLine}>
              <span>Digital Collected (Manual Record)</span>
              <span className="tabular">{summary.gcashCount} tx</span>
            </div>
          </section>

          {/* Total Collected */}
          <section className={styles.collectionCard} aria-label="Total Collected">
            <div className={styles.walletCardTop}>
              <span className={styles.passTitleGroup}>
                <Wallet size={17} strokeWidth={1.8} />
                <span>Total Collected</span>
              </span>
              <span className={styles.walletLightPill}>
                Refunded ₱{summary.refundedTotal.toLocaleString()}
              </span>
            </div>
            <div className={styles.heroCollected}>₱{summary.totalCollected.toLocaleString()}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                <span style={{ color: '#52525B' }}>Collection Progress ({payments.length} tx)</span>
                <strong className="tabular">{summary.capPct}%</strong>
              </div>
              <div className={styles.stripedTrack}>
                <div className={styles.stripedFill} style={{ width: `${summary.capPct}%` }} />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Lower Section: Activity Feed + Receipt Action Card */}
      <div className={styles.lowerSplit}>
        <section className={styles.ledgerCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700 }}>
              Activity Feed
            </h2>
            <span
              title="Payments and refunds are permanent ledger entries. Use Issue Refund to reverse a payment."
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 11,
                color: '#667085',
                cursor: 'help',
              }}
            >
              <Lock size={12} /> Permanent ledger (use Refund)
            </span>
          </div>
          <div>
            {activityItems.map((item) => {
              const isSelected = item.apptId === selectedAppt?.AppointmentID;
              const iconStyle =
                item.kind === 'refund'
                  ? { bg: '#F4F4F5', color: '#111111', Icon: RotateCcw }
                  : item.kind === 'gcash'
                    ? { bg: '#F4F4F5', color: '#111111', Icon: Smartphone }
                    : item.kind === 'cash'
                      ? { bg: '#F4F4F5', color: '#111111', Icon: Banknote }
                      : { bg: '#F4F4F5', color: '#111111', Icon: ArrowDownLeft };
              const Icon = iconStyle.Icon;

              return (
                <div
                  key={item.id}
                  className={`${styles.feedRow} ${isSelected ? styles.feedRowSelected : ''}`}
                  onClick={() => {
                    setSelectedApptId(item.apptId);
                    setFormError('');
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className={styles.txIcon} style={{ backgroundColor: iconStyle.bg, color: iconStyle.color, border: '1px solid #111111' }}>
                      <Icon size={17} strokeWidth={1.6} />
                    </span>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111111' }}>{item.title}</div>
                      <div className="tabular" style={{ fontSize: 11.5, color: '#52525B' }}>
                        {item.date} • {item.sub}
                      </div>
                    </div>
                  </div>
                  <span
                    className="tabular"
                    style={{
                      fontSize: 13.5,
                      fontWeight: 700,
                      color: item.kind === 'refund' ? '#3F3F46' : '#111111',
                    }}
                  >
                    {item.amount}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Receipt Action Card */}
        <section
          className={`${styles.receiptCard} ${shakeReceipt ? styles.shake : ''}`}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase' }}>
              Receipt • Appt #{selectedAppt?.AppointmentID}
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginTop: 2 }}>
              {selectedCustomer?.FullName ?? 'Select Appointment'}
            </h2>
            <div className="tabular" style={{ fontSize: 12.5, color: '#667085', marginTop: 4 }}>
              Paid ₱{selectedPaid.toLocaleString()} / ₱{selectedTotal.toLocaleString()} (Remaining ₱
              {Math.max(0, selectedTotal - selectedPaid).toLocaleString()})
            </div>
          </div>

          <div className={styles.tabBar}>
            <button
              type="button"
              className={`${styles.tabBtn} ${drawerMode === 'payment' ? styles.tabBtnActive : ''}`}
              onClick={() => {
                setDrawerMode('payment');
                setFormError('');
              }}
            >
              Record Payment
            </button>
            <button
              type="button"
              className={`${styles.tabBtn} ${drawerMode === 'refund' ? styles.tabBtnActive : ''}`}
              onClick={() => {
                setDrawerMode('refund');
                setFormError('');
              }}
            >
              Issue Refund
            </button>
          </div>

          {drawerMode === 'payment' ? (
            <form onSubmit={handlePayment} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label className={styles.field}>
                Appointment
                <select
                  className={styles.select}
                  value={selectedAppt?.AppointmentID ?? 101}
                  onChange={(e) => setSelectedApptId(Number(e.target.value))}
                >
                  {appointments.map((a) => {
                    const c = customers.find((cu) => cu.CustomerID === a.CustomerID);
                    return (
                      <option key={a.AppointmentID} value={a.AppointmentID}>
                        #{a.AppointmentID} {c?.FullName} (Bal ₱
                        {Math.max(0, getAppointmentTotal(a.AppointmentID) - getAppointmentPaid(a.AppointmentID))})
                      </option>
                    );
                  })}
                </select>
              </label>
              <label className={styles.field}>
                Amount (₱)
                <input
                  type="number"
                  step="0.01"
                  className={styles.input}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="Enter payment amount"
                  required
                />
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <label className={styles.field}>
                  Method
                  <select
                    className={styles.select}
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                  >
                    <option value="GCash">GCash</option>
                    <option value="Cash">Cash</option>
                  </select>
                </label>
                <label className={styles.field}>
                  Date
                  <StudioDatePicker
                    value={payDate}
                    onChange={setPayDate}
                    ariaLabel="Payment Date"
                    required
                  />
                </label>
              </div>
              {formError ? <div className={styles.errorBanner}>{formError}</div> : null}
              <button
                type="submit"
                disabled={savingPay}
                className={styles.primaryBtn}
                style={{ opacity: savingPay ? 0.65 : 1 }}
              >
                {savingPay ? 'Saving…' : 'Save Payment'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRefund} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label className={styles.field}>
                Parent Payment
                <select
                  className={styles.select}
                  value={paymentId}
                  onChange={(e) => setPaymentId(Number(e.target.value))}
                >
                  {payments.map((p) => (
                    <option key={p.PaymentID} value={p.PaymentID}>
                      #{p.PaymentID} — ₱{p.Amount} {p.Method} (Ref ₱{getPaymentRefunded(p.PaymentID)})
                    </option>
                  ))}
                </select>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <label className={styles.field}>
                  Amount (₱)
                  <input
                    type="number"
                    step="0.01"
                    className={styles.input}
                    value={refAmount}
                    onChange={(e) => setRefAmount(e.target.value)}
                    required
                  />
                </label>
                <label className={styles.field}>
                  Method
                  <select
                    className={styles.select}
                    value={refMethod}
                    onChange={(e) => setRefMethod(e.target.value as PaymentMethod)}
                  >
                    <option value="GCash">GCash</option>
                    <option value="Cash">Cash</option>
                  </select>
                </label>
              </div>
              <label className={styles.field}>
                Date
                <StudioDatePicker
                  value={refDate}
                  onChange={setRefDate}
                  ariaLabel="Refund Date"
                  required
                />
              </label>
              <label className={styles.field}>
                Reason *
                <input
                  className={styles.input}
                  value={refReason}
                  onChange={(e) => setRefReason(e.target.value)}
                  placeholder="Reason for refund"
                />
              </label>
              {formError ? <div className={styles.errorBanner}>{formError}</div> : null}
              <button
                type="submit"
                disabled={savingRef}
                className={styles.primaryBtn}
                style={{ opacity: savingRef ? 0.65 : 1 }}
              >
                {savingRef ? 'Saving…' : 'Save Refund'}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
