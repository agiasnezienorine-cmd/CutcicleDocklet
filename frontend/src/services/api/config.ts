import type { DataSourceMode } from '../../types/api';

function normalizeBaseUrl(raw: string | undefined): string {
  const value = (raw ?? '/api').trim();
  if (!value) return '/api';
  return value.endsWith('/') ? value.slice(0, -1) : value;
}

function parseDataSource(raw: string | undefined): DataSourceMode {
  return raw === 'api' ? 'api' : 'mock';
}

export const APP_CONFIG = {
  dataSource: parseDataSource(import.meta.env.VITE_DATA_SOURCE),
  apiBaseUrl: normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL),
} as const;
