import useSWR from "swr";

interface WeatherData {
  temperature: number;
  windspeed: number;
  weathercode: number;
  emoji: string;
  label: string;
  humidity: number | null;
  city: string;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function useWeather() {
  return useSWR<WeatherData>("/api/weather", fetcher, {
    refreshInterval: 600000, // 10 minutes
    revalidateOnFocus: false,
  });
}
