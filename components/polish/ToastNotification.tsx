"use client";

import { useState, useEffect, useCallback } from "react";
import { X, MessageSquare } from "lucide-react";

interface Toast {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
}

const initialToasts: Toast[] = [
  {
    id: "t1",
    icon: "slack",
    title: "New mention in #mobile-platform",
    subtitle: "Vikram Singh mentioned you",
  },
];

export function ToastProvider() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Show initial toast after mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setToasts(initialToasts);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  // Auto-dismiss after 8s
  useEffect(() => {
    if (toasts.length === 0) return;
    const timer = setTimeout(() => {
      setToasts((prev) => prev.slice(1));
    }, 8000);
    return () => clearTimeout(timer);
  }, [toasts]);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg max-w-xs animate-in slide-in-from-right"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-hover)",
          }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: "#611f69" }}
          >
            <MessageSquare className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold" style={{ color: "var(--text-primary)" }}>
              {toast.title}
            </p>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              {toast.subtitle}
            </p>
          </div>
          <button
            onClick={() => dismissToast(toast.id)}
            className="shrink-0 mt-0.5"
            style={{ color: "var(--text-muted)" }}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
