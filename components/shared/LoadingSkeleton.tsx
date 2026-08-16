export function LoadingSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3 p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 animate-pulse">
          <div className="w-8 h-8 rounded-full" style={{ background: "var(--bg-input)" }} />
          <div className="flex-1 space-y-2">
            <div className="h-3 rounded-full" style={{ background: "var(--bg-input)", width: `${60 + Math.random() * 30}%` }} />
            <div className="h-2 rounded-full" style={{ background: "var(--bg-input)", width: `${40 + Math.random() * 40}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div
      className="rounded-xl p-5 animate-pulse"
      style={{ background: "var(--bg-card)", border: "1px solid var(--border-default)" }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="h-4 w-24 rounded" style={{ background: "var(--bg-input)" }} />
        <div className="h-6 w-12 rounded" style={{ background: "var(--bg-input)" }} />
      </div>
      <div className="h-3 w-40 rounded mb-2" style={{ background: "var(--bg-input)" }} />
      <div className="h-2 w-20 rounded" style={{ background: "var(--bg-input)" }} />
    </div>
  );
}
