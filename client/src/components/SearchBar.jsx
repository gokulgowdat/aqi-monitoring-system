import { useState, useEffect, useRef } from 'react';
import { Search, LocateFixed, X, Loader2, MapPin } from 'lucide-react';
import { searchLocations } from '../services/geocoding';

const QUICK_CITIES = [
  { label: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
  { label: 'New Delhi', lat: 28.6139, lon: 77.209 },
  { label: 'London', lat: 51.5074, lon: -0.1278 },
  { label: 'Tokyo', lat: 35.6762, lon: 139.6503 },
];

export default function SearchBar({ onSelectLocation }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const items = await searchLocations(query);
        setResults(items);
        setOpen(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onSelectLocation(pos.coords.latitude, pos.coords.longitude, null, 12);
      },
      () => alert('Unable to access your location. Check browser permissions.')
    );
  };

  return (
    <div ref={containerRef} className="fixed top-4 left-4 z-[1000] w-[360px] max-w-[calc(100vw-2rem)]">
      {/* Main glass search input */}
      <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-slate-950/75 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl">
        <Search className="h-4 w-4 shrink-0 text-cyan-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Search any city, area, or landmark..."
          className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-400 outline-none"
        />
        {loading && <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />}
        {query && !loading && (
          <button
            onClick={() => {
              setQuery('');
              setResults([]);
              setOpen(false);
            }}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          onClick={handleLocateMe}
          title="Use my current location"
          className="rounded-xl bg-cyan-500/15 p-1.5 text-cyan-300 transition hover:bg-cyan-500/30"
        >
          <LocateFixed className="h-4 w-4" />
        </button>
      </div>

      {/* Quick-jump city chips */}
      <div className="mt-2 flex flex-wrap gap-1.5">
        {QUICK_CITIES.map((city) => (
          <button
            key={city.label}
            onClick={() => onSelectLocation(city.lat, city.lon, city.label, 11)}
            className="rounded-full border border-white/10 bg-slate-950/65 px-2.5 py-1 text-xs font-medium text-slate-300 backdrop-blur-md transition hover:border-cyan-400/50 hover:text-white"
          >
            {city.label}
          </button>
        ))}
      </div>

      {/* Search dropdown */}
      {open && results.length > 0 && (
        <ul className="mt-2 overflow-hidden rounded-2xl border border-white/15 bg-slate-950/90 shadow-2xl backdrop-blur-xl">
          {results.map((item, idx) => (
            <li key={`${item.lat}-${item.lon}-${idx}`}>
              <button
                onClick={() => {
                  onSelectLocation(item.lat, item.lon, `${item.shortName}${item.country ? `, ${item.country}` : ''}`, 11);
                  setQuery(item.shortName);
                  setOpen(false);
                }}
                className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left transition hover:bg-white/10"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-100">{item.shortName}</p>
                  <p className="truncate text-xs text-slate-400">{item.name}</p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}