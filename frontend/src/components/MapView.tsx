import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { useAlertStore } from '../store/alertStore.js';
import { useRealtimeAlerts, useUpdateLocation } from '../hooks/useRealtimeAlerts.js';
import 'mapbox-gl/dist/mapbox-gl.css';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

interface MapViewProps {
  onLocationChange?: (lat: number, lng: number) => void;
  selectedRoute?: any;
}

export function MapView({ onLocationChange, selectedRoute }: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [latitude, setLatitude] = useState<number>(32.7157); // Default: Dallas, TX
  const [longitude, setLongitude] = useState<number>(-97.3331);
  const { alerts } = useAlertStore();
  const alertMarkers = useRef<mapboxgl.Marker[]>([]);
  const routeSource = useRef<string | null>(null);

  useRealtimeAlerts(latitude, longitude, 10);
  useUpdateLocation(latitude, longitude);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || !MAPBOX_TOKEN) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [longitude, latitude],
      zoom: 11,
      pitch: 0,
      bearing: 0,
    });

    // Add traffic layer
    map.current.on('load', () => {
      if (!map.current) return;

      // Add sources if not already present
      if (!map.current.getSource('mapbox-traffic')) {
        map.current.addSource('mapbox-traffic', {
          type: 'vector',
          url: 'mapbox://mapbox.mapbox-traffic-v1',
        });

        map.current.addLayer(
          {
            id: 'traffic-flow',
            type: 'line',
            source: 'mapbox-traffic',
            'source-layer': 'traffic',
            paint: {
              'line-color': [
                'interpolate',
                ['linear'],
                ['get', 'congestion'],
                0,
                '#63be7b',
                0.5,
                '#fff044',
                1,
                '#f28cb1',
              ],
              'line-width': 2,
              'line-opacity': 0.7,
            },
          },
          'waterway'
        );
      }

      // Add route source
      routeSource.current = 'route-' + Date.now();
      map.current!.addSource(routeSource.current, {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: [],
          },
        },
      });

      map.current!.addLayer({
        id: 'route',
        type: 'line',
        source: routeSource.current,
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': '#2563eb',
          'line-width': 4,
        },
      });
    });

    // Add user location marker
    const userMarker = new mapboxgl.Marker({ color: '#3b82f6' })
      .setLngLat([longitude, latitude])
      .addTo(map.current);

    // Update route when selected route changes
    if (selectedRoute && map.current && routeSource.current) {
      const source = map.current.getSource(routeSource.current) as mapboxgl.GeoJSONSource;
      if (source) {
        source.setData({
          type: 'Feature',
          properties: {},
          geometry: selectedRoute.geometry,
        });

        // Fit bounds to route
        const bounds = new mapboxgl.LngLatBounds();
        selectedRoute.geometry.coordinates.forEach((coord: [number, number]) => {
          bounds.extend(coord);
        });
        map.current.fitBounds(bounds, { padding: 50 });
      }
    }

    return () => {
      // Cleanup on unmount
    };
  }, [latitude, longitude, MAPBOX_TOKEN]);

  // Update alert markers
  useEffect(() => {
    if (!map.current) return;

    // Clear existing markers
    alertMarkers.current.forEach((marker) => marker.remove());
    alertMarkers.current = [];

    // Add new markers for alerts
    alerts.forEach((alert) => {
      const popup = new mapboxgl.Popup().setHTML(
        `<div class="p-2">
          <h3 class="font-bold">${alert.title}</h3>
          <p class="text-sm">${alert.description}</p>
          <span class="text-xs opacity-75">${alert.severity}</span>
        </div>`
      );

      const colorMap: Record<string, string> = {
        critical: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6',
      };

      const marker = new mapboxgl.Marker({
        color: colorMap[alert.severity] || '#3b82f6',
      })
        .setLngLat([alert.location.longitude, alert.location.latitude])
        .setPopup(popup)
        .addTo(map.current!);

      alertMarkers.current.push(marker);
    });
  }, [alerts]);

  // Handle map click to set destination
  useEffect(() => {
    if (!map.current) return;

    const handleClick = (e: mapboxgl.MapMouseEvent) => {
      const { lng, lat } = e.lngLat;
      if (onLocationChange) {
        onLocationChange(lat, lng);
      }
    };

    map.current.on('click', handleClick);
    return () => {
      if (map.current) {
        map.current.off('click', handleClick);
      }
    };
  }, [onLocationChange]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full" />
      <div className="absolute top-4 left-4 bg-white p-2 rounded shadow">
        <p className="text-sm font-semibold">Alerts: {alerts.length}</p>
        <p className="text-xs opacity-75">Click map to set destination</p>
      </div>
    </div>
  );
}
