import { useState, useEffect } from 'react';
import {
  Sparkles,
  TrendingUp,
  HeartPulse,
  Leaf,
  Clock,
  Loader2,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { requestAiAnalysis } from '../services/aiAdvisor';
import { REFERENCE_STANDARDS } from '../utils/airQuality';

export default function AiAdvisor({ pin, envData, standard }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Clear previous report whenever the user pins a new location or switches standard
  useEffect(() => {
    setReport(null);
    setError(null);
  }, [pin.lat, pin.lon, standard]);

  const handleGenerate = async () => {
    if (!envData) return;
    setLoading(true);
    setError(null);
    try {
      const result = await requestAiAnalysis(pin, envData, standard);
      setReport(result);
    } catch (err) {
      setError(
        err.message.includes('Failed to fetch')
          ? 'Local AI backend is offline. Start it with "npm start" inside the server/ folder.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Action Header Card */}
      <div className="rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/15 via-slate-900/60 to-indigo-500/15 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-cyan-300">
              <Sparkles className="h-4 w-4" />
              <span className="text-xs font-bold tracking-wider uppercase">Gemini AI Analyst</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Evaluates live pollutants against{' '}
              <strong className="text-white">{REFERENCE_STANDARDS[standard].name}</strong> limits,
              48-hour trends, and weather dispersion to generate tailored mitigation plans.
            </p>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !envData}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg transition hover:bg-cyan-400 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing {pin.name}...
            </>
          ) : report ? (
            <>
              <RefreshCw className="h-3.5 w-3.5" />
              Regenerate AI Report
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Generate Trend & Mitigation Report
            </>
          )}
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <p className="leading-relaxed">{error}</p>
        </div>
      )}

      {/* Structured AI Report */}
      {report && (
        <div className="space-y-3">
          {/* Headline */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
            <p className="text-xs font-semibold leading-relaxed text-white">{report.headline}</p>
            {report.bestTimeWindow && (
              <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-[11px] font-medium text-emerald-300">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span>Best outdoor window: {report.bestTimeWindow}</span>
              </div>
            )}
          </div>

          {/* Trend & Weather Dispersion */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Trend & Weather Dispersion</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">{report.trendAnalysis}</p>
          </div>

          {/* Personal Health Advisory */}
          {report.healthAdvisory?.length > 0 && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                <HeartPulse className="h-3.5 w-3.5" />
                <span>Health & Exposure Advisory</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {report.healthAdvisory.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Mitigation Suggestions */}
          {report.mitigationStrategies?.length > 0 && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <Leaf className="h-3.5 w-3.5" />
                <span>Mitigation Strategies</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {report.mitigationStrategies.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}