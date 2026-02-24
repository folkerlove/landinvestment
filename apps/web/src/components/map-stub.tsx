'use client';

import { useEffect, useRef } from 'react';

interface MapStubProps {
  lat?: number;
  lng?: number;
  address?: string;
  onLocationSelect?: (lat: number, lng: number) => void;
}

/**
 * Map component interface.
 * Currently a stub — will be replaced with VWorld/OpenLayers integration.
 * The interface is stable: lat/lng/address props + onLocationSelect callback.
 */
export default function MapStub({
  lat,
  lng,
  address,
  onLocationSelect,
}: MapStubProps): React.ReactElement {
  const mapRef = useRef<HTMLDivElement>(null);

  const displayLat = lat ?? 37.5665;
  const displayLng = lng ?? 126.978;

  return (
    <div
      ref={mapRef}
      className="relative flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-gray-300 bg-gray-50"
    >
      <div className="text-center">
        <div className="mb-2 text-4xl">📍</div>
        <p className="text-sm font-medium text-gray-700">
          {address || '지도 영역 (VWorld/OpenLayers 연동 예정)'}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          위도: {displayLat.toFixed(4)}, 경도: {displayLng.toFixed(4)}
        </p>
        {onLocationSelect && (
          <button
            type="button"
            onClick={() => onLocationSelect(displayLat, displayLng)}
            className="mt-2 rounded bg-primary-600 px-3 py-1 text-xs text-white hover:bg-primary-700"
          >
            이 위치 선택
          </button>
        )}
      </div>
    </div>
  );
}
