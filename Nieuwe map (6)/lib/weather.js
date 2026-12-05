export const CITIES = {
  'De Bilt': [52.11, 5.18], Amsterdam: [52.37, 4.9], Rotterdam: [51.92, 4.48],
  Groningen: [53.22, 6.57], Eindhoven: [51.44, 5.47], Maastricht: [50.85, 5.69],
};

const CODES = [
  [[0], 'Zonnig'], [[1, 2], 'Half bewolkt'], [[3], 'Bewolkt'], [[45, 48], 'Mist'],
  [[51, 53, 55, 56, 57], 'Motregen'], [[61, 63, 80, 81], 'Regen'], [[65, 82], 'Zware regen'],
  [[66, 67, 71, 73, 75, 77, 85, 86], 'Sneeuw of ijzel'], [[95, 96, 99], 'Onweer'],
];
export function describe(code) {
  const f = CODES.find(([list]) => list.includes(code));
  return f ? f[1] : 'Wisselend';
}

export async function getWeather(city = 'De Bilt') {
  const [lat, lon] = CITIES[city] || CITIES['De Bilt'];
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation` +
    `&hourly=precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    `&timezone=Europe%2FAmsterdam&forecast_days=7&forecast_hours=8`;
  try {
    const r = await fetch(url, { next: { revalidate: 900 } });
    if (!r.ok) return null;
    const j = await r.json();
    return {
      city,
      temp: Math.round(j.current.temperature_2m),
      feels: Math.round(j.current.apparent_temperature),
      wind: Math.round(j.current.wind_speed_10m),
      text: describe(j.current.weather_code),
      hours: j.hourly.time.map((t, i) => ({ t: t.slice(11, 16), mm: j.hourly.precipitation[i] })),
      days: j.daily.time.map((t, i) => ({
        date: t, text: describe(j.daily.weather_code[i]),
        max: Math.round(j.daily.temperature_2m_max[i]), min: Math.round(j.daily.temperature_2m_min[i]),
        rain: j.daily.precipitation_probability_max[i] ?? 0,
      })),
    };
  } catch (e) { return null; }
}
