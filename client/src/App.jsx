import { useState, useCallback, useEffect } from 'react';
import MapView from './components/MapView';
import SearchBar from './components/SearchBar';
import MapControls from './components/MapControls';
import DashboardPanel from './components/DashboardPanel';
import { reverseGeocode } from './services/geocoding';
import { fetchLocationEnvironment } from './services/openMeteo';

const WAQI_TOKEN = import.meta.env.VITE_WAQI_TOKEN || '';

export default function App() {
  const [pin, setPin] = useState({
    lat: 12.9716,
    lon: 77.5946,
    name: 'Bengaluru, India',
  });
  const [zoom, setZoom] = useState(11);
  const [basemap, setBasemap] = useState('dark');
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [heatmapLayer, setHeatmapLayer] = useState('usepa-aqi');

  const [envData, setEnvData] = useState(null);
  const [loadingEnv, setLoadingEnv] = useState(false);
  const [envError, setEnvError] = useState(null);

  const loadEnvironment = useCallback(async (lat, lon) => {
    setLoadingEnv(true);
    setEnvError(null);
    try {
      const data = await fetchLocationEnvironment(lat, lon);
      setEnvData(data);
    } catch (err) {
      setEnvError(err.message || 'Could not load live AQI data.');
    } finally {
      setLoadingEnv(false);
    }
  }, []);

  useEffect(() => {
    loadEnvironment(pin.lat, pin.lon);
  }, [pin.lat, pin.lon, loadEnvironment]);

  const handleSelectLocation = useCallback(async (lat, lon, knownName = null, targetZoom = null) => {
    if (targetZoom) setZoom(targetZoom);
    if (knownName) {
      setPin({ lat, lon, name: knownName });
      return;
    }
    setPin({ lat, lon, name: 'Locating...' });
    const name = await reverseGeocode(lat, lon);
    setPin((prev) => (prev.lat === lat && prev.lon === lon ? { lat, lon, name } : prev));
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#090d16]">
      <MapView
        pin={pin}
        zoom={zoom}
        basemap={basemap}
        showHeatmap={showHeatmap}
        heatmapLayer={heatmapLayer}
        waqiToken={WAQI_TOKEN}
        onMapClick={(lat, lon) => handleSelectLocation(lat, lon)}
      />

      <SearchBar onSelectLocation={handleSelectLocation} />

      <DashboardPanel
        pin={pin}
        envData={envData}
        loading={loadingEnv}
        error={envError}
        onRefresh={() => loadEnvironment(pin.lat, pin.lon)}
      />

      <MapControls
        basemap={basemap}
        setBasemap={setBasemap}
        showHeatmap={showHeatmap}
        setShowHeatmap={setShowHeatmap}
        heatmapLayer={heatmapLayer}
        setHeatmapLayer={setHeatmapLayer}
        hasWaqiToken={Boolean(WAQI_TOKEN)}
      />
    </div>
  );
}