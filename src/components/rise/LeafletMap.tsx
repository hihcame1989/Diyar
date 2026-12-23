import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { usePrefs } from '../../context/PreferencesContext';
import { formatLocalShort, inferCurrencyFromCountry } from '../../data/countries';
import { Property } from '../../types/rise';

interface LeafletMapProps {
  properties: Property[];
  selectedId?: string | null;
  onSelectProperty?: (id: string) => void;
  center: [number, number];
  zoom?: number;
  fitToPropertiesKey?: string;
  className?: string;
  radiusKm?: number;
  pickerMode?: boolean;
  onPickLocation?: (lat: number, lng: number) => void;
}

export const LeafletMap: React.FC<LeafletMapProps> = ({
  properties,
  selectedId,
  onSelectProperty,
  center,
  zoom = 12,
  fitToPropertiesKey,
  className = 'h-[420px] w-full',
  radiusKm,
  pickerMode = false,
  onPickLocation,
}) => {
  const { lang } = usePrefs();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const lastFitKeyRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: true,
      scrollWheelZoom: false,
      worldCopyJump: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    if (pickerMode && onPickLocation) {
      map.on('click', (e: L.LeafletMouseEvent) => {
        onPickLocation(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
      });
    }

    window.setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (fitToPropertiesKey && fitToPropertiesKey !== lastFitKeyRef.current && properties.length > 0 && !pickerMode) {
      lastFitKeyRef.current = fitToPropertiesKey;
      const bounds = L.latLngBounds(properties.map((p) => [p.lat, p.lng] as [number, number]));
      if (bounds.isValid()) {
        if (properties.length === 1) {
          map.setView([properties[0].lat, properties[0].lng], 12, { animate: true, duration: 0.45 });
        } else {
          map.fitBounds(bounds, { padding: [46, 46], maxZoom: 12, animate: true });
        }
        return;
      }
    }

    map.setView(center, zoom, { animate: true, duration: 0.45 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center[0], center[1], zoom, fitToPropertiesKey]);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (circleRef.current) {
      circleRef.current.remove();
      circleRef.current = null;
    }

    if (radiusKm && radiusKm > 0) {
      circleRef.current = L.circle(center, {
        radius: radiusKm * 1000,
        color: '#0F6A52',
        weight: 1.5,
        fillColor: '#10B981',
        fillOpacity: 0.1,
      }).addTo(map);
    }

    if (pickerMode) {
      const pin = L.divIcon({
        className: 'rise-price-pin',
        html: `<div class="rise-price-pin-inner is-selected">📍</div>`,
        iconSize: [40, 28],
        iconAnchor: [20, 14],
      });
      L.marker(center, { icon: pin }).addTo(layer);
      return;
    }

    properties.forEach((prop) => {
      const isSelected = prop.id === selectedId;
      const currency = prop.currency || inferCurrencyFromCountry(prop.country);
      const label = formatLocalShort(prop.price, currency, lang);
      const width = Math.max(66, Math.min(108, label.length * 8 + 18));

      const icon = L.divIcon({
        className: 'rise-price-pin',
        html: `<div class="rise-price-pin-inner ${isSelected ? 'is-selected' : ''}">${label}</div>`,
        iconSize: [width, 28],
        iconAnchor: [width / 2, 14],
      });
      const marker = L.marker([prop.lat, prop.lng], { icon }).addTo(layer);
      if (onSelectProperty) {
        marker.on('click', () => onSelectProperty(prop.id));
      }
    });
  }, [properties, selectedId, center[0], center[1], radiusKm, pickerMode, onSelectProperty, lang]);

  return (
    <div
      ref={containerRef}
      className={`rounded-2xl border border-[var(--border-subtle)] overflow-hidden z-0 ${className}`}
      aria-label="Interactive worldwide real estate map"
    />
  );
};
