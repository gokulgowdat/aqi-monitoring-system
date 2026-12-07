import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

const MODEL_CHAIN = [
  'gemini-3.5-flash-lite',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
];

async function generateWithFallback(prompt) {
  let lastError;
  for (const model of MODEL_CHAIN) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.4,
        },
      });
      return { text: response.text, model };
    } catch (err) {
      lastError = err;
      const status = err?.status || err?.code;
      console.warn(`Model ${model} failed (status ${status}), trying next fallback...`);
      // Only fall back on transient overload / rate limit / not-found errors
      if (![404, 429, 500, 503].includes(status)) {
        throw err;
      }
    }
  }
  throw lastError;
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', aiConfigured: Boolean(ai) });
});

app.post('/api/analyze', async (req, res) => {
  const { location, coords, standard, currentAq, currentWeather, breaches, trendSummary } = req.body;

  if (!ai) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is missing in server/.env. Add your key and restart the server.',
    });
  }

  const prompt = `You are an environmental air quality scientist and public health advisor.
Analyze the following live air quality and meteorological data for ${location} (${coords.lat.toFixed(3)}, ${coords.lon.toFixed(3)}).

LIVE READINGS:
- US EPA AQI: ${currentAq.us_aqi ?? 'N/A'} | EU AQI: ${currentAq.european_aqi ?? 'N/A'}
- PM2.5: ${currentAq.pm2_5 ?? 'N/A'} µg/m³ | PM10: ${currentAq.pm10 ?? 'N/A'} µg/m³
- NO2: ${currentAq.nitrogen_dioxide ?? 'N/A'} µg/m³ | O3: ${currentAq.ozone ?? 'N/A'} µg/m³
- SO2: ${currentAq.sulphur_dioxide ?? 'N/A'} µg/m³ | CO: ${currentAq.carbon_monoxide ?? 'N/A'} µg/m³

REFERENCE STANDARD (${standard}):
- Breaches: ${breaches.length ? breaches.join('; ') : 'All monitored pollutants are within reference limits.'}

WEATHER & DISPERSION:
- Temperature: ${currentWeather.temperature_2m ?? 'N/A'} °C | Humidity: ${currentWeather.relative_humidity_2m ?? 'N/A'}%
- Wind Speed: ${currentWeather.wind_speed_10m ?? 'N/A'} km/h | Pressure: ${currentWeather.surface_pressure ?? 'N/A'} hPa

48-HOUR AQI TREND SUMMARY:
- Past 24h Avg AQI: ${trendSummary.pastAvg ?? 'N/A'} | Next 48h Avg AQI: ${trendSummary.nextAvg ?? 'N/A'}
- Next 48h Peak AQI: ${trendSummary.peakAqi ?? 'N/A'} (around ${trendSummary.peakTime ?? 'N/A'})
- Next 48h Cleanest Window: AQI ${trendSummary.bestAqi ?? 'N/A'} (around ${trendSummary.bestTime ?? 'N/A'})

Return strictly valid JSON with this exact schema (no markdown fences):
{
  "headline": "One concise sentence summarizing the current air quality status and primary driver.",
  "trendAnalysis": "2-3 crisp sentences explaining the 24h-to-48h trajectory and how current wind/humidity/weather affects pollutant dispersion.",
  "bestTimeWindow": "Short phrase recommending the safest time window for outdoor activity based on the forecast.",
  "healthAdvisory": [
    "Actionable advice 1 (outdoor exertion / sensitive groups)",
    "Actionable advice 2 (mask / filtration recommendation)",
    "Actionable advice 3 (indoor ventilation timing)"
  ],
  "mitigationStrategies": [
    "Targeted source-control or urban mitigation step 1 for the dominant pollutant(s)",
    "Targeted mitigation step 2 (transport, construction, energy, or green cover)",
    "Targeted mitigation step 3 (monitoring, community, or policy action)"
  ]
}`;

  try {
    const { text, model } = await generateWithFallback(prompt);
    console.log(`AI analysis generated successfully via ${model}`);
    const parsed = JSON.parse(text);
    res.json(parsed);
  } catch (err) {
    console.error('Gemini API error:', err);
    res.status(500).json({
      error: 'AI analysis temporarily unavailable due to high API demand. Try again in a moment.',
    });
  }
});

app.listen(PORT, () => {
  console.log(`AQ Monitoring AI server running at http://localhost:${PORT}`);
});