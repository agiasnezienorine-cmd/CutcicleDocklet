import type { StudioEntranceCounts } from '../../types/domain';
import {
  SEED_APPOINTMENTS,
  SEED_CUSTOMERS,
  SEED_PAYMENTS,
  SEED_PURCHASES,
  SEED_REFUNDS,
  SEED_SERVICES,
  SEED_SUPPLIES,
} from './studioSeed';

const TODAY_SAMPLE_DATE = '2026-12-01';

export async function getMockStudioEntranceCounts(): Promise<StudioEntranceCounts> {
  const todayBookingsCount = SEED_APPOINTMENTS.filter(
    (apt) => apt.apptDateTime.startsWith(TODAY_SAMPLE_DATE) && (apt.status === 'Booked' || apt.status === 'Completed'),
  ).length;

  const pendingDesignCount = SEED_APPOINTMENTS.filter(
    (apt) => apt.status === 'Booked' && !apt.designReceived,
  ).length;

  const unpaidAppointmentsCount = SEED_APPOINTMENTS.filter(
    (apt) => apt.status !== 'Cancelled' && apt.status !== 'No-show' && apt.balanceDue > 0,
  ).length;

  // BR14: Only ACTIVE supplies at or below reorder level appear in low-stock warnings
  const activeLowStockCount = SEED_SUPPLIES.filter(
    (sup) => sup.isActive && sup.quantity <= sup.reorderLevel,
  ).length;

  // BR18: Earnings = Sales - Refunds - Expenses
  const totalSales = SEED_PAYMENTS.reduce((sum, p) => sum + p.amount, 0);
  const totalRefunds = SEED_REFUNDS.reduce((sum, r) => sum + r.amount, 0);
  const totalExpenses = SEED_PURCHASES.reduce((sum, p) => sum + p.totalCost, 0);

  return {
    todayBookingsCount,
    pendingDesignCount,
    totalClientsCount: SEED_CUSTOMERS.length,
    servicesCount: SEED_SERVICES.length,
    unpaidAppointmentsCount,
    activeLowStockCount,
    monthlyEarnings: totalSales - totalRefunds - totalExpenses,
  };
}
