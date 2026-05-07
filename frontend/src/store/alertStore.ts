import { create } from 'zustand';
import { Alert } from '../types/index.js';

interface AlertState {
  alerts: Alert[];
  newAlert: Alert | null;
  filteredAlerts: Alert[];
  filterType: 'all' | 'critical' | 'warning' | 'info';

  setAlerts: (alerts: Alert[]) => void;
  addAlert: (alert: Alert) => void;
  removeAlert: (alertId: string) => void;
  setNewAlert: (alert: Alert | null) => void;
  setFilterType: (type: 'all' | 'critical' | 'warning' | 'info') => void;
  getFilteredAlerts: () => Alert[];
  clearOldAlerts: () => void;
}

export const useAlertStore = create<AlertState>((set, get) => ({
  alerts: [],
  newAlert: null,
  filteredAlerts: [],
  filterType: 'all',

  setAlerts: (alerts) =>
    set({ alerts, filteredAlerts: get().filterAlerts(alerts, get().filterType) }),

  addAlert: (alert) => {
    const alerts = [...get().alerts, alert];
    set({
      alerts,
      newAlert: alert,
      filteredAlerts: get().filterAlerts(alerts, get().filterType),
    });
  },

  removeAlert: (alertId) => {
    const alerts = get().alerts.filter((a) => a._id !== alertId);
    set({
      alerts,
      filteredAlerts: get().filterAlerts(alerts, get().filterType),
    });
  },

  setNewAlert: (alert) => set({ newAlert: alert }),

  setFilterType: (type) => {
    const state = get();
    set({
      filterType: type,
      filteredAlerts: state.filterAlerts(state.alerts, type),
    });
  },

  getFilteredAlerts: () => {
    const state = get();
    return state.filterAlerts(state.alerts, state.filterType);
  },

  clearOldAlerts: () => {
    const now = new Date();
    const alerts = get().alerts.filter(
      (alert) => new Date(alert.expiresAt) > now
    );
    set({
      alerts,
      filteredAlerts: get().filterAlerts(alerts, get().filterType),
    });
  },

  filterAlerts: (alerts: Alert[], type: string) => {
    if (type === 'all') return alerts;
    return alerts.filter((alert) => alert.severity === type);
  },
}));
