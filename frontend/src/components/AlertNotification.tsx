import { useEffect, useState } from 'react';
import { Alert } from '../types/index.js';

interface AlertNotificationProps {
  alert: Alert;
  onClose?: () => void;
}

export function AlertNotification({ alert, onClose }: AlertNotificationProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 6000); // Auto-dismiss after 6 seconds

    return () => clearTimeout(timer);
  }, [onClose]);

  if (!isVisible) return null;

  const bgColorMap: Record<string, string> = {
    critical: 'bg-red-500',
    warning: 'bg-yellow-500',
    info: 'bg-blue-500',
  };

  const iconMap: Record<string, string> = {
    critical: '🚨',
    warning: '⚠️',
    info: 'ℹ️',
  };

  return (
    <div
      className={`${bgColorMap[alert.severity]} text-white p-4 rounded-lg shadow-lg mb-2 max-w-md animate-slide-in`}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl">{iconMap[alert.severity]}</span>
        <div className="flex-1">
          <h3 className="font-bold">{alert.title}</h3>
          <p className="text-sm opacity-90">{alert.description}</p>
          {alert.location.address && (
            <p className="text-xs opacity-75 mt-1">{alert.location.address}</p>
          )}
        </div>
        <button
          onClick={() => {
            setIsVisible(false);
            onClose?.();
          }}
          className="text-white opacity-75 hover:opacity-100"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
