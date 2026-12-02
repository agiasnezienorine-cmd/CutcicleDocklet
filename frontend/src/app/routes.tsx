import { Navigate, Route, Routes } from 'react-router-dom';
import { CentralizedStudio } from '../studio/CentralizedStudio';
import { HomePage } from '../pages/HomePage';
import { StudioShell } from '../pages/studio/StudioShell';
import { WireframeShell } from '../pages/wireframe/WireframeShell';
import { AppLayout } from './AppLayout';
import { DesignSystemPage } from './DesignSystemPage';
import { ModuleShellPreview } from './ModuleShellPreview';
import { SettingsPlaceholder } from './SettingsPlaceholder';

export function AppRoutes() {
  return (
    <Routes>
      {/* Phase 2: Tactile Pastel Studio App */}
      <Route path="/" element={<StudioShell />} />
      <Route path="/wireframe" element={<WireframeShell />} />
      <Route path="/studio" element={<CentralizedStudio />} />

      {/* State B — Opened Modules on Consistent White Grid Workspace with Persistent Navigation */}
      <Route element={<AppLayout />}>
        <Route path="/home" element={<HomePage />} />
        <Route
          path="/bookings"
          element={
            <ModuleShellPreview
              moduleId="bookings"
              plannedFeatures={[
                'Right-hero physical calendar (Month, Week, Day) + Mobile Agenda default',
                'Under-1-minute booking form with ≥1 service requirement (BR6)',
                'Duration-based end time & 30-min prep interval indicator (BR6, BR8)',
                'Exact statuses: Booked, Completed, Cancelled, No-show (BR10)',
              ]}
            />
          }
        />
        <Route
          path="/clients"
          element={
            <ModuleShellPreview
              moduleId="clients"
              plannedFeatures={[
                'Green cutting-mat grid of laminated Client ID cards',
                'Slide-over profile drawer with allergies (default None) & preferences (BR5)',
                'Search, sort & unpaid-balance filtering (no invented email field)',
                'Linked appointment history & Cash/GCash payment history',
              ]}
            />
          }
        />
        <Route
          path="/services"
          element={
            <ModuleShellPreview
              moduleId="services"
              plannedFeatures={[
                'Per-service folder tabs (no invented database categories)',
                'Catalog pricing (₱350 sets / ₱150 removal) & DurationHours (BR1–BR3)',
                'Clear BR4 note on ₱300 nail-service-with-hair unit price rule',
                'Create & edit services cleanly honoring unique ServiceName',
              ]}
            />
          }
        />
        <Route
          path="/payments"
          element={
            <ModuleShellPreview
              moduleId="payments"
              plannedFeatures={[
                'Cash & GCash ledger only (no bank transfers or cards, BR11)',
                'Multiple payments per appointment capped at service total (BR12)',
                'Serrated receipt detail slip & unpaid balances queue',
                'Payment-linked refunds capped at payment amount; free redos unrecorded (BR21)',
              ]}
            />
          }
        />
        <Route
          path="/supplies"
          element={
            <ModuleShellPreview
              moduleId="supplies"
              plannedFeatures={[
                'Overhead nail equipment organizer compartments & stock tags',
                'Active low-stock warnings (Qty <= ReorderLevel, BR14)',
                'Inactive supplies preserved & usable until quantity reaches 0 (BR14)',
                'Shopee-default suppliers, actual-cost purchases (BR17) & usage logs (BR16)',
              ]}
            />
          }
        />
        <Route
          path="/reports"
          element={
            <ModuleShellPreview
              moduleId="reports"
              plannedFeatures={[
                'Stepped manila filing folders for Daily, Weekly & Monthly periods',
                'Authoritative Earnings = Sales − Refunds − Expenses summary (BR18)',
                'Cash vs. GCash breakdown, customer count & busiest days',
                'Best-selling services, active low supplies & Shopee purchase expenses',
              ]}
            />
          }
        />
        <Route path="/design-system" element={<DesignSystemPage />} />
        <Route path="/settings" element={<SettingsPlaceholder />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
