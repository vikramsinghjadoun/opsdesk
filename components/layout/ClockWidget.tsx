"use client";

import { useState, useEffect } from "react";

export function ClockWidget() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!time) return null;

  const hours = time.getHours().toString().padStart(2, "0");
  const minutes = time.getMinutes().toString().padStart(2, "0");
  const seconds = time.getSeconds().toString().padStart(2, "0");

  const dateStr = time.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex flex-col items-center">
      <div className="font-mono text-[28px] font-bold tracking-wider" style={{ color: "var(--text-primary)" }}>
        {hours}
        <span className="opacity-60">:</span>
        {minutes}
        <span className="opacity-60">:</span>
        {seconds}
      </div>
      <div className="text-[12px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
        {dateStr}
      </div>
    </div>
  );
}
