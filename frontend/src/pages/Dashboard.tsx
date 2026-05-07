import { useState, useEffect } from 'react';
import { MapView } from '../components/MapView.js';
import { AlertPanel } from '../components/AlertPanel.js';
import { AlertNotification } from '../components/AlertNotification.js';
import { useAlertStore } from '../store/alertStore.js';
import { alertService } from '../services/AlertService.js';

export function Dashboard() {
  const { newAlert, setNewAlert } = useAlertStore();
  const [destination, setDestination] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<any>(null);
  const [showNotifications, setShowNotifications] = useState(true);

  useEffect(() => {
    // Load initial alerts
    alertService.getAlerts(50);
  }, []);

  const handleLocationChange = (lat: number, lng: number) => {
    setDestination({ lat, lng });
  };

  const dismissNotification = () => {
    setNewAlert(null);
  };

  return (
    <div className="w-screen h-screen flex bg-gray-100">
      {/* Main map area */}
      <div className="flex-1 relative">
        <MapView
          onLocationChange={handleLocationChange}
          selectedRoute={selectedRoute}
        />

        {/* Notification container */}
        {showNotifications && (
          <div className="absolute bottom-4 right-4 max-w-md space-y-2">
            {newAlert && (
              <AlertNotification alert={newAlert} onClose={dismissNotification} />
            )}
          </div>
        )}

        {/* Destination info */}
        {destination && (
          <div className="absolute bottom-4 left-4 bg-white p-4 rounded-lg shadow-lg max-w-sm">
            <h3 className="font-bold mb-2">Selected Destination</h3>
            <p className="text-sm text-gray-600">
              Latitude: {destination.lat.toFixed(4)}
            </p>
            <p className="text-sm text-gray-600">
              Longitude: {destination.lng.toFixed(4)}
            </p>
            <button
              onClick={() => setDestination(null)}
              className="mt-2 w-full bg-red-500 text-white py-1 rounded text-sm hover:bg-red-600"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Alert panel sidebar */}
      <div className="w-96 bg-white border-l border-gray-200 overflow-auto">
        <AlertPanel />
      </div>
    </div>
  );
}
