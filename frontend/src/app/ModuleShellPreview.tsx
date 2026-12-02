import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { StudioObjectArtwork } from '../assets/studio/StudioObjects';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { getStudioModule, type StudioModuleId } from '../studio/studioModules';
import styles from './ModuleShellPreview.module.css';

interface ModuleShellPreviewProps {
  moduleId: StudioModuleId;
  plannedFeatures: string[];
}

function getFrameClass(moduleId: StudioModuleId): string {
  switch (moduleId) {
    case 'home':
      return 'surface-cork';
    case 'clients':
      return 'surface-cutting-mat';
    case 'payments':
      return 'surface-receipt';
    default:
      return 'surface-paper';
  }
}

export function ModuleShellPreview({ moduleId, plannedFeatures }: ModuleShellPreviewProps) {
  const mod = getStudioModule(moduleId);

  return (
    <section className={styles.wrapper}>
      <div className={`${styles.materialFrame} ${getFrameClass(moduleId)}`}>
        <div className={styles.innerSheet}>
          <div className={styles.contentCol}>
            <div className={styles.titleRow}>
              <h2>{mod.label} Workspace</h2>
              <Badge tone="butter">Phase 2 Shell · Ready for Phase 3</Badge>
            </div>

            <p className={styles.desc}>{mod.subtitle}</p>

            <ul className={styles.list}>
              {plannedFeatures.map((item) => (
                <li key={item} className={styles.listItem}>
                  <span className={styles.dot} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className={styles.actions}>
              <Link to="/">
                <Button variant="secondary" size="sm">
                  <ArrowLeft size={15} aria-hidden="true" />
                  Return to Illustrated Studio
                </Button>
              </Link>
              <Link to="/design-system">
                <Button variant="soft" size="sm">
                  Inspect Design System
                </Button>
              </Link>
            </div>
          </div>

          <div className={styles.artBox} style={{ backgroundColor: mod.softVar }}>
            <StudioObjectArtwork moduleId={moduleId} />
          </div>
        </div>
      </div>
    </section>
  );
}
