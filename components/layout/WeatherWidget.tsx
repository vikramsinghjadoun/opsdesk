"use client";

import { useWeather } from "@/hooks/useWeather";
import { Droplets, Wind } from "lucide-react";

export function WeatherWidget() {
  const { data, isLoading } = useWeather();

  if (isLoading || !data) {
    return (
      <div
        className="flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px]"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-default)",
          color: "var(--text-secondary)",
        }}
      >
        <span className="animate-pulse">Loading...</span>
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-2.5 px-3 py-1.5 rounded-full text-[12px]"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-default)",
      }}
    >
      <span className="text-base">{data.emoji}</span>
      <span className="font-medium" style={{ color: "var(--text-primary)" }}>
        {data.temperature}°C
      </span>
      <span style={{ color: "var(--text-secondary)" }}>{data.city}</span>
      {data.humidity !== null && (
        <span className="flex items-center gap-0.5" style={{ color: "var(--text-muted)" }}>
          <Droplets className="w-3 h-3" />
          {data.humidity}%
        </span>
      )}
      <span className="flex items-center gap-0.5" style={{ color: "var(--text-muted)" }}>
        <Wind className="w-3 h-3" />
        {data.windspeed} km/h
      </span>
    </div>
  );
}
