import type { InputHTMLAttributes } from 'react';
import styles from './ui.module.css';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function Input({ label, error, id, className = '', ...props }: InputProps) {
  const inputId = id ?? `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  return (
    <div className={`${styles.field} ${className}`.trim()}>
      <label htmlFor={inputId} className={styles.fieldLabel}>
        {label}
      </label>
      <input id={inputId} className={styles.input} aria-invalid={Boolean(error)} {...props} />
      {error ? (
        <span className={styles.fieldError} role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
