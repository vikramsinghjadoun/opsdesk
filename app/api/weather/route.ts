import { NextResponse } from "next/server";

const GURGAON_LAT = 28.4595;
const GURGAON_LON = 77.0266;

const WEATHER_URL = `https://api.open-meteo.com/v1/forecast?latitude=${GURGAON_LAT}&longitude=${GURGAON_LON}&current_weather=true&hourly=relativehumidity_2m,windspeed_10m&timezone=Asia/Kolkata`;

const WMO_CODES: Record<number, { emoji: string; label: string }> = {
  0: { emoji: "☀️", label: "Clear" },
  1: { emoji: "🌤️", label: "Mostly Clear" },
  2: { emoji: "⛅", label: "Partly Cloudy" },
  3: { emoji: "☁️", label: "Overcast" },
  45: { emoji: "🌫️", label: "Foggy" },
  48: { emoji: "🌫️", label: "Icy Fog" },
  51: { emoji: "🌦️", label: "Light Drizzle" },
  53: { emoji: "🌦️", label: "Drizzle" },
  55: { emoji: "🌦️", label: "Heavy Drizzle" },
  61: { emoji: "🌧️", label: "Light Rain" },
  63: { emoji: "🌧️", label: "Moderate Rain" },
  65: { emoji: "🌧️", label: "Heavy Rain" },
  66: { emoji: "🌧️", label: "Freezing Rain" },
  67: { emoji: "🌧️", label: "Heavy Freezing Rain" },
  71: { emoji: "❄️", label: "Light Snow" },
  73: { emoji: "❄️", label: "Snow" },
  75: { emoji: "❄️", label: "Heavy Snow" },
  77: { emoji: "❄️", label: "Snow Grains" },
  80: { emoji: "🌦️", label: "Rain Showers" },
  81: { emoji: "🌦️", label: "Moderate Showers" },
  82: { emoji: "🌦️", label: "Heavy Showers" },
  85: { emoji: "❄️", label: "Snow Showers" },
  86: { emoji: "❄️", label: "Heavy Snow Showers" },
  95: { emoji: "⛈️", label: "Thunderstorm" },
  96: { emoji: "⛈️", label: "Thunderstorm + Hail" },
  99: { emoji: "⛈️", label: "Thunderstorm + Heavy Hail" },
};

function getWeatherInfo(code: number) {
  return WMO_CODES[code] || { emoji: "🌡️", label: "Unknown" };
}

export async function GET() {
  try {
    const res = await fetch(WEATHER_URL, { next: { revalidate: 600 } });
    const data = await res.json();

    const current = data.current_weather;
    const weatherInfo = getWeatherInfo(current.weathercode);

    // Get current hour's humidity from hourly data
    const currentHourIndex = data.hourly?.time?.findIndex((t: string) => {
      const hourTime = new Date(t);
      const now = new Date();
      return hourTime.getHours() === now.getHours() && hourTime.getDate() === now.getDate();
    }) ?? 0;

    const humidity = data.hourly?.relativehumidity_2m?.[currentHourIndex] ?? null;

    return NextResponse.json({
      temperature: Math.round(current.temperature),
      windspeed: Math.round(current.windspeed),
      weathercode: current.weathercode,
      emoji: weatherInfo.emoji,
      label: weatherInfo.label,
      humidity,
      city: "Gurgaon",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch weather data" },
      { status: 500 }
    );
  }
}
