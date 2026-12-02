import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export type AlertType = 'error' | 'warning' | 'success' | 'info';

export interface AppAlert {
  id: number;
  type: AlertType;
  message: string;
  exiting?: boolean;
}

const AUTO_DISMISS_MS = 3500;
const FADE_OUT_MS = 250;

interface AlertContextValue {
  alerts: AppAlert[];
  showAlert: (type: AlertType, message: string) => void;
  dismissAlert: (id: number) => void;
  clearAlerts: () => void;
}

const AlertContext = createContext<AlertContextValue | null>(null);

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<AppAlert[]>([]);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const clearTimer = useCallback((id: number) => {
    const existing = timersRef.current.get(id);
    if (existing) {
      clearTimeout(existing);
      timersRef.current.delete(id);
    }
  }, []);

  const dismissAlert = useCallback(
    (id: number) => {
      clearTimer(id);
      setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, exiting: true } : a)));
      const fadeTimer = setTimeout(() => {
        timersRef.current.delete(id);
        setAlerts((prev) => prev.filter((a) => a.id !== id));
      }, FADE_OUT_MS);
      timersRef.current.set(id, fadeTimer);
    },
    [clearTimer]
  );

  const clearAlerts = useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current.clear();
    setAlerts([]);
  }, []);

  const showAlert = useCallback(
    (type: AlertType, message: string) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setAlerts((prev) => [{ id, type, message, exiting: false }, ...prev].slice(0, 5));
      const autoTimer = setTimeout(() => {
        dismissAlert(id);
      }, AUTO_DISMISS_MS);
      timersRef.current.set(id, autoTimer);
    },
    [dismissAlert]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return (
    <AlertContext.Provider value={{ alerts, showAlert, dismissAlert, clearAlerts }}>
      {children}
    </AlertContext.Provider>
  );
}

export function useAlerts() {
  const ctx = useContext(AlertContext);
  if (!ctx) {
    throw new Error('useAlerts must be used inside AlertProvider');
  }
  return ctx;
}
