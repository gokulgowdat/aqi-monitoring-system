import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import { BASEMAPS } from './MapControls';

const customPin = L.divIcon({
  className: 'custom-aqi-pin',
  html: `
    <div class="pin-pulse"></div>
    <div class="pin-core"></div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

function MapController({ center, zoom, onMapClick }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.flyTo(center, zoom, { duration: 1.2 });
    }
  }, [center, zoom, map]);

  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });

  return null;
}

export default function MapView({
  pin,
  zoom,
  basemap,
  showHeatmap,
  heatmapLayer,
  waqiToken,
  onMapClick,
}) {
  const activeBase = BASEMAPS[basemap] || BASEMAPS.dark;

  return (
    <MapContainer
      center={[pin.lat, pin.lon]}
      zoom={zoom}
      minZoom={2}
      maxBounds={[
        [-85, -180],
        [85, 180],
      ]}
      worldCopyJump={true}
      zoomControl={false}
      className="h-full w-full bg-[#090d16]"
    >
      <ZoomControl position="bottomright" />

      {/* Base World Map */}
      <TileLayer
        key={basemap}
        url={activeBase.url}
        attribution={activeBase.attribution}
        className={activeBase.className}
      />

      {/* Live WAQI Global AQI Heatmap Overlay */}
      {showHeatmap && waqiToken && (
        <TileLayer
          key={heatmapLayer}
          url={`https://tiles.aqicn.org/tiles/${heatmapLayer}/{z}/{x}/{y}.png?token=${waqiToken}`}
          attribution="Air Quality Tiles &copy; waqi.info"
          opacity={0.78}
        />
      )}

      {/* Pinned Location Marker */}
      <Marker position={[pin.lat, pin.lon]} icon={customPin} />

      <MapController center={[pin.lat, pin.lon]} zoom={zoom} onMapClick={onMapClick} />
    </MapContainer>
  );
}