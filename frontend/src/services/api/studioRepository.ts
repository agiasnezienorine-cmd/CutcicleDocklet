import type { StudioEntranceCounts } from '../../types/domain';
import { getMockStudioEntranceCounts } from '../mocks/mockStudioSummary';
import { apiClient } from './apiClient';
import { APP_CONFIG } from './config';

interface DashboardSummaryApiResponse {
  kpis?: {
    appointments_today_count?: number;
    total_customers?: number;
    low_stock_supplies_count?: number;
  };
}

export const studioRepository = {
  async getEntranceCounts(): Promise<StudioEntranceCounts> {
    if (APP_CONFIG.dataSource === 'mock') {
      return getMockStudioEntranceCounts();
    }

    // Proposed endpoint — pending backend confirmation (see docs/API_CONTRACTS.md)
    const response = await apiClient.get<DashboardSummaryApiResponse>('/dashboard/summary');
    return {
      todayBookingsCount: response.kpis?.appointments_today_count ?? 0,
      pendingDesignCount: 0,
      totalClientsCount: response.kpis?.total_customers ?? 0,
      servicesCount: 4,
      unpaidAppointmentsCount: 0,
      activeLowStockCount: response.kpis?.low_stock_supplies_count ?? 0,
      monthlyEarnings: 0,
    };
  },
};
