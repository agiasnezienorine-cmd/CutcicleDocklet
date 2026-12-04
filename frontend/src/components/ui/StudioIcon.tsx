import {
  Bell,
  CalendarDots,
  ChartLineUp,
  CheckCircle,
  Clock,
  DotsThree,
  Drop,
  HandSoap,
  House,
  MagnifyingGlass,
  Package,
  PaintBrush,
  PencilSimple,
  Plus,
  SignOut,
  Sparkle,
  Trash,
  UsersThree,
  Wallet,
  WarningCircle,
  type IconWeight,
} from '@phosphor-icons/react';

export type StudioIconName =
  | 'home'
  | 'bookings'
  | 'clients'
  | 'services'
  | 'payments'
  | 'supplies'
  | 'reports'
  | 'search'
  | 'bell'
  | 'logout'
  | 'more'
  | 'sparkle'
  | 'plus'
  | 'edit'
  | 'trash'
  | 'clock'
  | 'check'
  | 'warning'
  | 'sanitation'
  | 'gel';

const ICON_MAP = {
  home: House,
  bookings: CalendarDots,
  clients: UsersThree,
  services: PaintBrush,
  payments: Wallet,
  supplies: Package,
  reports: ChartLineUp,
  search: MagnifyingGlass,
  bell: Bell,
  logout: SignOut,
  more: DotsThree,
  sparkle: Sparkle,
  plus: Plus,
  edit: PencilSimple,
  trash: Trash,
  clock: Clock,
  check: CheckCircle,
  warning: WarningCircle,
  sanitation: HandSoap,
  gel: Drop,
} as const;

export interface StudioIconProps {
  name: StudioIconName;
  size?: number;
  active?: boolean;
  weight?: IconWeight;
  color?: string;
}

export function StudioIcon({
  name,
  size = 18,
  active = false,
  weight,
  color,
}: StudioIconProps) {
  const Component = ICON_MAP[name];
  const resolvedWeight: IconWeight = weight ?? (active ? 'duotone' : 'regular');
  return <Component size={size} weight={resolvedWeight} color={color} aria-hidden="true" />;
}
