import { useState, type FormEvent } from 'react';
import { Lock, Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import styles from './StudioViews.module.css';

export function LoginPhase2() {
  const { login } = useStore();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = login(password);
    if (!res.ok) {
      setError(res.error ?? 'Access Denied (BR19).');
      setShake(true);
      setTimeout(() => setShake(false), 260);
    } else {
      setError('');
    }
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        backgroundColor: 'var(--bg-canvas)',
        display: 'grid',
        placeItems: 'center',
        padding: 20,
      }}
    >
      <div
        className={`${styles.card} ${shake ? styles.ruleShake : ''}`}
        style={{
          width: '100%',
          maxWidth: 420,
          padding: 28,
          borderRadius: 24,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: 'var(--ink-dark)',
              color: '#FFFFFF',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
            }}
          >
            <Sparkles size={19} />
          </div>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.025em' }}>
              cLaws &amp; Order
            </h1>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              CuticleDocklet • Tibanga, Iligan City
            </p>
          </div>
        </div>

        <div style={{ height: 1, backgroundColor: 'var(--border-hairline)', margin: '12px 0' }} />

        <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '12px 0 16px' }}>
          Solo-owner workspace for <strong>Ms. Carlyn Faith Catane</strong> (BR19).
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label className={styles.field}>
            Studio Passcode
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Lock
                size={15}
                style={{ position: 'absolute', left: 12, color: 'var(--text-secondary)' }}
              />
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter studio passcode"
                required
                className={`${styles.input} ${error ? styles.inputError : ''}`}
                style={{ width: '100%', height: 42, paddingLeft: 36 }}
              />
            </div>
          </label>

          {error ? <div className={styles.errorBanner}>{error}</div> : null}

          <button type="submit" className={styles.primaryBtn} style={{ height: 42, marginTop: 4 }}>
            Unlock Studio
          </button>
        </form>
      </div>
    </div>
  );
}
