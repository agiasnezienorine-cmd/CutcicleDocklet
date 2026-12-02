import { useMemo, useState, type FormEvent } from 'react';
import { ArrowDownLeft, Banknote, Lock, RotateCcw, Smartphone } from 'lucide-react';
import { useStore, type PaymentMethod } from '../../context/StoreContext';
import styles from './PaymentsPhase2.module.css';

type DrawerMode = 'payment' | 'refund';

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

  const summary = useMemo(() => {
    const totalCollected = payments.reduce((s, p) => s + p.Amount, 0);
    const cashTotal = payments.filter((p) => p.Method === 'Cash').reduce((s, p) => s + p.Amount, 0);
    const gcashTotal = payments.filter((p) => p.Method === 'GCash').reduce((s, p) => s + p.Amount, 0);
    const refundedTotal = refunds.reduce((s, r) => s + r.Amount, 0);
    const totalDue = appointments.reduce((s, a) => s + getAppointmentTotal(a.AppointmentID), 0);
    const capPct = totalDue > 0 ? Math.min(100, Math.round((totalCollected / totalDue) * 100)) : 100;
    return { totalCollected, cashTotal, gcashTotal, refundedTotal, capPct };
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

  const handlePayment = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedAppt) return;
    const res = addPayment({
      AppointmentID: selectedAppt.AppointmentID,
      PaymentDate: payDate,
      Amount: Number(payAmount),
      Method: payMethod,
    });
    if (!res.ok) {
      triggerShake(res.error ?? 'Payment exceeds remaining balance (BR12).');
      return;
    }
    setFormError('');
    setPayAmount('');
  };

  const handleRefund = (e: FormEvent) => {
    e.preventDefault();
    const res = addRefund({
      PaymentID: paymentId,
      RefundDate: refDate,
      Amount: Number(refAmount),
      Method: refMethod,
      Reason: refReason,
    });
    if (!res.ok) {
      triggerShake(res.error ?? 'Refund exceeds payment or missing reason (BR21).');
      return;
    }
    setFormError('');
    setRefAmount('');
    setRefReason('');
  };

  return (
    <div className={styles.wrap}>
      {/* Upper Section: 2 Layered Wallet Pocket Cards + Frosted Balance Summary */}
      <div className={styles.upperWalletGrid}>
        <section className={`${styles.pocketOuter} ${styles.pocketObsidian}`}>
          <div className={styles.innerCardAmber}>
            <span>Cash Drawer</span>
            <Banknote size={17} />
          </div>
          <div className={styles.pocketBody}>
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase' }}>
              Cash Collected
            </span>
            <div className={styles.pocketAmount}>₱{summary.cashTotal.toLocaleString()}</div>
          </div>
        </section>

        <section className={`${styles.pocketOuter} ${styles.pocketIndigo}`}>
          <div className={styles.innerCardMint}>
            <span>GCash Wallet</span>
            <Smartphone size={17} />
          </div>
          <div className={styles.pocketBody}>
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase' }}>
              Digital Collected
            </span>
            <div className={styles.pocketAmount}>₱{summary.gcashTotal.toLocaleString()}</div>
          </div>
        </section>

        <section className={styles.summaryGlass}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase' }}>
                Total Collected
              </span>
              <div className={styles.heroCollected}>₱{summary.totalCollected.toLocaleString()}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: 11, color: '#667085' }}>Refunded</span>
              <div className="tabular" style={{ fontSize: 18, fontWeight: 700, color: '#E5484D' }}>
                ₱{summary.refundedTotal.toLocaleString()}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span style={{ color: '#667085' }}>Studio Cap Collection (BR12)</span>
              <strong className="tabular">{summary.capPct}%</strong>
            </div>
            <div className={styles.stripedTrack}>
              <div className={styles.stripedFill} style={{ width: `${summary.capPct}%` }} />
            </div>
          </div>
        </section>
      </div>

      {/* Lower Section: 65% Activity Feed + 35% Receipt-Style Action Card */}
      <div className={styles.lowerSplit}>
        <section className={styles.feedGlass}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700 }}>
              Activity Feed
            </h2>
            <span
              title="Payments & refunds are immutable audit records per BR12/BR21. Use Issue Refund to reverse a charge."
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 11,
                color: '#667085',
                cursor: 'help',
              }}
            >
              <Lock size={12} /> Immutable ledger (use Refund)
            </span>
          </div>
          <div>
            {activityItems.map((item) => {
              const isSelected = item.apptId === selectedAppt?.AppointmentID;
              const iconStyle =
                item.kind === 'refund'
                  ? { bg: 'rgba(244, 63, 94, 0.14)', color: '#E5484D', Icon: RotateCcw }
                  : item.kind === 'gcash'
                    ? { bg: 'rgba(99, 102, 241, 0.14)', color: '#6366F1', Icon: Smartphone }
                    : item.kind === 'cash'
                      ? { bg: 'rgba(245, 158, 11, 0.14)', color: '#EA580C', Icon: Banknote }
                      : { bg: 'rgba(16, 185, 129, 0.14)', color: '#10B981', Icon: ArrowDownLeft };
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
                    <span className={styles.txIcon} style={{ backgroundColor: iconStyle.bg, color: iconStyle.color }}>
                      <Icon size={17} strokeWidth={1.75} />
                    </span>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0B101B' }}>{item.title}</div>
                      <div className="tabular" style={{ fontSize: 11.5, color: '#667085' }}>
                        {item.date} • {item.sub}
                      </div>
                    </div>
                  </div>
                  <span
                    className="tabular"
                    style={{
                      fontSize: 13.5,
                      fontWeight: 700,
                      color: item.kind === 'refund' ? '#E5484D' : '#10B981',
                    }}
                  >
                    {item.amount}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Receipt-Style Action Card */}
        <aside className={`${styles.receiptCard} ${shakeReceipt ? styles.shake : ''}`}>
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
                  placeholder="Enter amount (BR12)"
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
                  <input
                    type="date"
                    className={styles.input}
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    required
                  />
                </label>
              </div>
              {formError ? <div className={styles.errorBanner}>{formError}</div> : null}
              <button type="submit" className={styles.primaryBtn}>
                Save Payment (BR12)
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
                <input
                  type="date"
                  className={styles.input}
                  value={refDate}
                  onChange={(e) => setRefDate(e.target.value)}
                  required
                />
              </label>
              <label className={styles.field}>
                Reason *
                <input
                  className={styles.input}
                  value={refReason}
                  onChange={(e) => setRefReason(e.target.value)}
                  placeholder="Required per BR21"
                />
              </label>
              {formError ? <div className={styles.errorBanner}>{formError}</div> : null}
              <button type="submit" className={styles.primaryBtn}>
                Save Refund (BR21)
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
