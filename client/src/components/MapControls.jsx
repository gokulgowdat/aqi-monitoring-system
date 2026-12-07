import { Layers, Flame } from 'lucide-react';

export const BASEMAPS = {
  dark: {
    label: 'Dark',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    className: 'dark-map-tiles',
  },
  light: {
    label: 'Light',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    className: '',
  },
  satellite: {
    label: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri World Imagery',
    className: '',
  },
};

export const HEATMAP_LAYERS = [
  { id: 'usepa-aqi', label: 'AQI' },
  { id: 'usepa-pm25', label: 'PM2.5' },
  { id: 'usepa-10', label: 'PM10' },
  { id: 'usepa-no2', label: 'NO₂' },
  { id: 'usepa-o3', label: 'O₃' },
];

const AQI_LEGEND = [
  { label: '0-50', color: '#009966' },
  { label: '51-100', color: '#ffde33' },
  { label: '101-150', color: '#ff9933' },
  { label: '151-200', color: '#cc0033' },
  { label: '201-300', color: '#660099' },
  { label: '300+', color: '#7e0023' },
];

export default function MapControls({
  basemap,
  setBasemap,
  showHeatmap,
  setShowHeatmap,
  heatmapLayer,
  setHeatmapLayer,
  hasWaqiToken,
}) {
  return (
    <div className="fixed bottom-5 left-4 z-[1000] flex flex-col gap-2.5">
      {/* AQI Legend Bar when Heatmap is ON */}
      {showHeatmap && (
        <div className="rounded-2xl border border-white/15 bg-slate-950/80 px-3 py-2 backdrop-blur-xl">
          <div className="mb-1 flex items-center justify-between text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            <span>US EPA AQI Scale</span>
            {!hasWaqiToken && <span className="text-amber-400">Add VITE_WAQI_TOKEN in .env</span>}
          </div>
          <div className="flex overflow-hidden rounded-full">
            {AQI_LEGEND.map((item) => (
              <div
                key={item.label}
                style={{ backgroundColor: item.color }}
                className="px-2 py-0.5 text-[10px] font-bold text-slate-950/90 first:pl-2.5 last:pr-2.5 last:text-white"
              >
                {item.label}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/15 bg-slate-950/80 p-1.5 shadow-2xl backdrop-blur-xl">
        {/* Basemap Switcher */}
        <div className="flex items-center gap-1 pr-2 border-r border-white/10">
          <Layers className="mx-1.5 h-3.5 w-3.5 text-slate-400" />
          {Object.entries(BASEMAPS).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => setBasemap(key)}
              className={`rounded-xl px-2.5 py-1 text-xs font-medium transition ${
                basemap === key
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {cfg.label}
            </button>
          ))}
        </div>

        {/* Live Heatmap Toggle */}
        <button
          onClick={() => setShowHeatmap(!showHeatmap)}
          className={`flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold transition ${
            showHeatmap
              ? 'bg-orange-500/25 text-orange-300 ring-1 ring-orange-400/50'
              : 'text-slate-300 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Flame className="h-3.5 w-3.5" />
          AQI Heatmap
        </button>

        {/* Pollutant Layer Selector */}
        {showHeatmap && (
          <div className="flex items-center gap-1 border-l border-white/10 pl-2">
            {HEATMAP_LAYERS.map((layer) => (
              <button
                key={layer.id}
                onClick={() => setHeatmapLayer(layer.id)}
                className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                  heatmapLayer === layer.id
                    ? 'bg-white/20 text-white'
                    : 'text-slate-400 hover:bg-white/10 hover:text-slate-200'
                }`}
              >
                {layer.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}