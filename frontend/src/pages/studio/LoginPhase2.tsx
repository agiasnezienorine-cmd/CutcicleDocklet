import { useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Eye, EyeSlash, Lock, Sparkle, User } from '@phosphor-icons/react';
import { useStore } from '../../context/StoreContext';
import styles from './LoginPhase2.module.css';

// Official CuticleDocklet brand logo asset (preserves original aspect ratio).
const STUDIO_LOGO_SRC: string | null = '/logo-full.png';

export function LoginPhase2() {
  const { login, useMockMode } = useStore();
  const [username, setUsername] = useState(useMockMode ? 'carlyn' : '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const reducedMotion = useReducedMotion();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await login(username, password);
      if (!res.ok) {
        setError(res.error ?? 'Incorrect passcode. Please try again.');
        setShake(true);
        window.setTimeout(() => setShake(false), 260);
      } else {
        setError('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    const target = e.currentTarget;
    window.setTimeout(() => {
      target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 120);
  };

  return (
    <div className={styles.loginViewport}>
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className={`${styles.splitShell} ${shake ? styles.shake : ''}`}
      >
        {/* Desktop & Tablet Left Brand Identity Panel */}
        <section className={styles.brandPanel} aria-label="Studio Brand">
          <div className={styles.brandHeader}>
            <div className={styles.logoSlot}>
              {STUDIO_LOGO_SRC ? (
                <motion.img
                  src={STUDIO_LOGO_SRC}
                  alt="CuticleDocklet"
                  className={styles.logoImg}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                />
              ) : (
                <span className={styles.logoWordmark}>CuticleDocklet</span>
              )}
            </div>
            <h1 className={styles.studioTitle}>cLaws &amp; Order</h1>
            <span className={styles.studioMeta}>Nail Studio • Tibanga, Iligan City</span>
          </div>

          <div className={styles.illustrationCard}>
            <img
              src="/monoline/nail-studio.svg"
              alt="cLaws & Order Nail Studio Storefront"
              className={styles.storefrontImg}
            />
          </div>

          <div className={styles.brandFooter}>
            <span className={styles.ownerChip}>
              <span className={styles.ownerAvatarFrame}>
                <img
                  src="/monoline/carlyn-owner.svg"
                  alt="Carlyn Faith Catane"
                  className={styles.ownerAvatar}
                />
              </span>
              <span>Ms. Carlyn Faith Catane</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Sparkle size={14} weight="duotone" color="#C4B5FD" aria-hidden="true" />
              <span>Owner Workspace</span>
            </span>
          </div>
        </section>

        {/* Phone Compact Brand Banner (< 768px) */}
        <div className={styles.mobileBrandTop}>
          <div className={styles.mobileBrandRow}>
            <div className={styles.logoSlot}>
              {STUDIO_LOGO_SRC ? (
                <motion.img
                  src={STUDIO_LOGO_SRC}
                  alt="CuticleDocklet"
                  className={styles.logoImg}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                />
              ) : (
                <span className={styles.logoWordmark}>CuticleDocklet</span>
              )}
            </div>
            <span className={styles.ownerAvatarFrame}>
              <img
                src="/monoline/carlyn-owner.svg"
                alt="Carlyn Faith Catane"
                className={styles.ownerAvatar}
              />
            </span>
          </div>
          <div>
            <h2 className={styles.studioTitle} style={{ fontSize: 22 }}>
              cLaws &amp; Order
            </h2>
            <div className={styles.studioMeta}>Nail Studio • Tibanga, Iligan City</div>
          </div>
        </div>

        {/* Right Authentication Form */}
        <section className={styles.authPanel} aria-label="Studio Sign In">
          <div className={styles.authHeader}>
            <h2 className={styles.welcomeTitle}>Welcome back.</h2>
            <p className={styles.welcomeSub}>
              Manage your studio, one beautiful set at a time.
            </p>
          </div>

          <form className={styles.authForm} onSubmit={handleSubmit}>
            <label className={styles.fieldLabel}>
              Username
              <div className={styles.inputWrap}>
                <span className={styles.inputIcon} aria-hidden="true">
                  <User size={16} weight="duotone" />
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (error) setError('');
                  }}
                  onFocus={handleInputFocus}
                  placeholder="Enter owner username"
                  autoComplete="username"
                  required
                  disabled={submitting}
                  className={`${styles.input} ${error ? styles.inputError : ''}`}
                />
              </div>
            </label>

            <label className={styles.fieldLabel}>
              Studio Passcode
              <div className={styles.inputWrap}>
                <span className={styles.inputIcon} aria-hidden="true">
                  <Lock size={16} weight="duotone" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  onFocus={handleInputFocus}
                  placeholder="Enter studio passcode"
                  autoComplete="current-password"
                  required
                  disabled={submitting}
                  className={`${styles.input} ${error ? styles.inputError : ''}`}
                />
                <button
                  type="button"
                  className={styles.eyeBtn}
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide passcode' : 'Show passcode'}
                >
                  {showPassword ? <EyeSlash size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {error ? (
              <div className={styles.errorBanner} role="alert">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className={styles.signInBtn}
              aria-label="Unlock Studio"
            >
              <span>{submitting ? 'Signing in…' : 'Sign In'}</span>
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </button>
          </form>
        </section>
      </motion.div>
    </div>
  );
}
