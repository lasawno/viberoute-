import { useState, useEffect } from 'react';
import { useAlertStore } from '../store/alertStore.js';
import { Alert } from '../types/index.js';

export function AlertPanel() {
  const { alerts, filterType, setFilterType } = useAlertStore();
  const [filteredAlerts, setFilteredAlerts] = useState<Alert[]>(alerts);

  useEffect(() => {
    const filtered =
      filterType === 'all'
        ? alerts
        : alerts.filter((a) => a.severity === filterType);
    setFilteredAlerts(filtered);
  }, [alerts, filterType]);

  const severityColors: Record<string, string> = {
    critical: 'border-red-500 bg-red-50',
    warning: 'border-yellow-500 bg-yellow-50',
    info: 'border-blue-500 bg-blue-50',
  };

  const severityTextColors: Record<string, string> = {
    critical: 'text-red-700',
    warning: 'text-yellow-700',
    info: 'text-blue-700',
  };

  const severityBadgeColors: Record<string, string> = {
    critical: 'bg-red-200 text-red-800',
    warning: 'bg-yellow-200 text-yellow-800',
    info: 'bg-blue-200 text-blue-800',
  };

  return (
    <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-4">
      <div className="mb-4">
        <h2 className="text-xl font-bold mb-3">Alerts</h2>
        <div className="flex gap-2">
          {(['all', 'critical', 'warning', 'info'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1 rounded text-sm font-medium transition ${
                filterType === type
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
              {type !== 'all' && (
                <span className="ml-1">
                  ({alerts.filter((a) => a.severity === type).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filteredAlerts.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No alerts</p>
          </div>
        ) : (
          filteredAlerts.map((alert) => (
            <div
              key={alert._id}
              className={`border-l-4 p-3 rounded cursor-pointer hover:shadow transition ${
                severityColors[alert.severity]
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className={`font-semibold ${severityTextColors[alert.severity]}`}>
                    {alert.title}
                  </h3>
                  <p className="text-sm text-gray-700 mt-1">{alert.description}</p>
                  {alert.location.address && (
                    <p className="text-xs text-gray-500 mt-1">
                      📍 {alert.location.address}
                    </p>
                  )}
                </div>
                <span
                  className={`ml-2 px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${
                    severityBadgeColors[alert.severity]
                  }`}
                >
                  {alert.type}
                </span>
              </div>
              {alert.metadata?.warnings && (
                <div className="mt-2 text-xs text-gray-600">
                  {alert.metadata.warnings.map((w: string, i: number) => (
                    <div key={i}>• {w}</div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="mt-4 text-xs text-gray-500 border-t pt-2">
        Total Active Alerts: {alerts.length}
      </div>
    </div>
  );
}
