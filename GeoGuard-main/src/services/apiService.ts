export interface LiveWeatherData {
  location: string;
  temperature_c: number;
  precipitation_mm: number;
  wind_speed_kmh: number;
  weather_condition: string;
  timestamp: string;
  statusTag: 'LIVE · UPDATED JUST NOW' | 'CACHED' | 'SIMULATED / DEMO';
}

export interface LiveSeismicEvent {
  id: string;
  place: string;
  magnitude: number;
  depth_km: number;
  time: string;
  statusTag: 'LIVE · USGS FEED' | 'SIMULATED / DEMO';
}

// In-memory cache for Tier 2 fallback
let weatherCache: Record<string, LiveWeatherData> = {};
let seismicCache: LiveSeismicEvent[] = [];

export async function fetchLiveWeather(
  locationName: string,
  lat: number,
  lng: number
): Promise<LiveWeatherData> {
  const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  
  try {
    // Attempt Tier 1: Real Open-Meteo Weather API
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`,
      { signal: AbortSignal.timeout(4000) }
    );

    if (res.ok) {
      const data = await res.json();
      const curr = data.current_weather;
      
      const liveData: LiveWeatherData = {
        location: locationName,
        temperature_c: curr.temperature,
        precipitation_mm: curr.weathercode > 50 ? 45.0 : 0.0,
        wind_speed_kmh: curr.windspeed,
        weather_condition: curr.weathercode > 50 ? 'Rain / Tropical Moisture' : 'Clear / Part-Cloudy',
        timestamp: new Date().toLocaleTimeString(),
        statusTag: 'LIVE · UPDATED JUST NOW',
      };

      weatherCache[cacheKey] = liveData;
      return liveData;
    }
  } catch (err) {
    console.warn('Real weather API unreachable, dropping to Tier 2 cache or Tier 3 simulation fallback.', err);
  }

  // Tier 2: Cached data fallback
  if (weatherCache[cacheKey]) {
    return { ...weatherCache[cacheKey], statusTag: 'CACHED' };
  }

  // Tier 3/4: Realistic Local Simulation Fallback
  return {
    location: locationName,
    temperature_c: 29.5,
    precipitation_mm: 14.2,
    wind_speed_kmh: 22.0,
    weather_condition: 'Monsoon Depression / Heavy Shower',
    timestamp: 'Simulated Feed',
    statusTag: 'SIMULATED / DEMO',
  };
}

export async function fetchLiveSeismicFeed(): Promise<LiveSeismicEvent[]> {
  try {
    // Attempt Tier 1: Real USGS Earthquake API
    const res = await fetch(
      'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minmagnitude=2.5&limit=5',
      { signal: AbortSignal.timeout(4000) }
    );

    if (res.ok) {
      const data = await res.json();
      const events: LiveSeismicEvent[] = data.features.map((f: any) => ({
        id: f.id,
        place: f.properties.place || 'Unknown Region',
        magnitude: f.properties.mag,
        depth_km: f.geometry.coordinates[2],
        time: new Date(f.properties.time).toLocaleTimeString(),
        statusTag: 'LIVE · USGS FEED',
      }));

      seismicCache = events;
      return events;
    }
  } catch (err) {
    console.warn('USGS Seismic API unreachable, using fallback.', err);
  }

  if (seismicCache.length > 0) return seismicCache;

  return [
    {
      id: 'usgs-sim-1',
      place: '24 km ENE of Visakhapatnam, Andhra Pradesh',
      magnitude: 3.2,
      depth_km: 10,
      time: 'Simulated 1 hr ago',
      statusTag: 'SIMULATED / DEMO',
    },
    {
      id: 'usgs-sim-2',
      place: 'Wayanad Ridge, Kerala',
      magnitude: 2.8,
      depth_km: 5,
      time: 'Simulated 3 hrs ago',
      statusTag: 'SIMULATED / DEMO',
    }
  ];
}
