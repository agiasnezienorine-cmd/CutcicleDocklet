import { useState, type FormEvent } from 'react';
import { useStore } from '../../context/StoreContext';
import styles from './wireframe.module.css';

export function LoginView() {
  const { login } = useStore();
  const [password, setPassword] = useState('');
  const [inlineError, setInlineError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await login('carlyn', password);
    if (!res.ok) {
      setInlineError(res.error ?? 'Access Denied (BR19).');
    } else {
      setInlineError('');
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: '64px auto', padding: '0 16px' }}>
      <div className={styles.box}>
        <h1 style={{ fontSize: 18, marginBottom: 4 }}>CuticleDocklet — Owner Login (BR19)</h1>
        <p className={styles.muted} style={{ marginBottom: 12 }}>
          cLaws &amp; Order Nail Studio • Tibanga, Iligan City (Owner: Ms. Carlyn Faith Catane)
        </p>

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="owner-password">Owner Password</label>
            <input
              id="owner-password"
              type="password"
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password (claws2026)"
              required
            />
          </div>

          {inlineError ? (
            <div className={`${styles.alertBox} ${styles.alertError}`} style={{ marginBottom: 10 }}>
              <span>{inlineError}</span>
            </div>
          ) : null}

          <button type="submit" className={styles.btnPrimary}>
            Log In
          </button>
          <p className={styles.muted} style={{ marginTop: 10 }}>
            Demo password: <code>claws2026</code>
          </p>
        </form>
      </div>
    </div>
  );
}
