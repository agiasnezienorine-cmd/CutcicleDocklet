import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import { Button } from './Button';
import styles from './ui.module.css';

interface StateFeedbackProps {
  kind: 'loading' | 'empty' | 'error';
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateFeedback({
  kind,
  title,
  description,
  actionLabel,
  onAction,
}: StateFeedbackProps) {
  return (
    <div className={styles.feedbackBox} role={kind === 'error' ? 'alert' : 'status'}>
      <div className={styles.feedbackIcon} aria-hidden="true">
        {kind === 'loading' ? <Loader2 size={22} /> : null}
        {kind === 'empty' ? <Inbox size={22} /> : null}
        {kind === 'error' ? <AlertTriangle size={22} /> : null}
      </div>
      <h3 className={styles.feedbackTitle}>{title}</h3>
      <p className={styles.feedbackText}>{description}</p>
      {actionLabel && onAction ? (
        <Button variant={kind === 'error' ? 'primary' : 'secondary'} size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
