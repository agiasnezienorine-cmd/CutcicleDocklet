export type StudioModuleId =
  | 'home'
  | 'bookings'
  | 'services'
  | 'clients'
  | 'payments'
  | 'supplies'
  | 'reports';

export interface StudioModuleMeta {
  id: StudioModuleId;
  label: string;
  route: string;
  placement: 'wall' | 'table';
  accentVar: string;
  softVar: string;
  materialIdentity: string;
  subtitle: string;
}

export const STUDIO_MODULES: StudioModuleMeta[] = [
  {
    id: 'home',
    label: 'Home',
    route: '/home',
    placement: 'wall',
    accentVar: 'var(--color-blush)',
    softVar: 'var(--color-blush-soft)',
    materialIdentity: 'Corkboard Workspace',
    subtitle: 'Daily overview, pinned bookings, operational alerts & pending tasks',
  },
  {
    id: 'bookings',
    label: 'Bookings',
    route: '/bookings',
    placement: 'wall',
    accentVar: 'var(--color-sky)',
    softVar: 'var(--color-sky-soft)',
    materialIdentity: 'Physical Calendar Workspace',
    subtitle: 'Month, week, day & agenda schedule with 30-minute prep interval',
  },
  {
    id: 'services',
    label: 'Services',
    route: '/services',
    placement: 'table',
    accentVar: 'var(--color-lilac)',
    softVar: 'var(--color-lilac-soft)',
    materialIdentity: 'Folder Organizer',
    subtitle: 'Nail services, studio prices (₱350 / ₱150) & durations',
  },
  {
    id: 'clients',
    label: 'Clients',
    route: '/clients',
    placement: 'table',
    accentVar: 'var(--color-mint)',
    softVar: 'var(--color-mint-soft)',
    materialIdentity: 'Green Cutting-Mat ID Organizer',
    subtitle: 'Customer ID cards, allergies, preferences & visit history',
  },
  {
    id: 'payments',
    label: 'Payments',
    route: '/payments',
    placement: 'table',
    accentVar: 'var(--color-butter)',
    softVar: 'var(--color-butter-soft)',
    materialIdentity: 'Receipt & Transaction Organizer',
    subtitle: 'Cash & GCash payments, unpaid balances & refund slips',
  },
  {
    id: 'supplies',
    label: 'Supplies',
    route: '/supplies',
    placement: 'table',
    accentVar: 'var(--color-coral)',
    softVar: 'var(--color-coral-soft)',
    materialIdentity: 'Nail Equipment Organizer',
    subtitle: 'Inventory compartments, low-stock alerts, Shopee suppliers & usage',
  },
  {
    id: 'reports',
    label: 'Reports',
    route: '/reports',
    placement: 'table',
    accentVar: 'var(--color-amber)',
    softVar: 'var(--color-butter-soft)',
    materialIdentity: 'Filing Folder Workspace',
    subtitle: 'Daily, weekly & monthly sales, expenses & studio earnings',
  },
];

export function getStudioModule(id: StudioModuleId): StudioModuleMeta {
  return STUDIO_MODULES.find((m) => m.id === id) ?? STUDIO_MODULES[0];
}
