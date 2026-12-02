import { FlaskConical } from 'lucide-react';
import { APP_CONFIG } from '../../services/api/config';
import styles from '../ui/ui.module.css';

export function MockModeBanner() {
  if (APP_CONFIG.dataSource !== 'mock') {
    return null;
  }

  return (
    <span
      className={styles.mockBanner}
      title="Displaying sample studio records for independent frontend development (VITE_DATA_SOURCE=mock)"
    >
      <FlaskConical size={13} aria-hidden="true" />
      Mock Data Mode
    </span>
  );
}
