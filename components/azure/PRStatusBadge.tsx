const statusConfig: Record<string, { bg: string; color: string; label: string }> = {
  active: { bg: "#60a5fa22", color: "#60a5fa", label: "Active" },
  completed: { bg: "#10b98122", color: "#34d399", label: "Completed" },
  abandoned: { bg: "#9ca3af22", color: "#9ca3af", label: "Abandoned" },
  draft: { bg: "#f59e0b22", color: "#f59e0b", label: "Draft" },
};

export function PRStatusBadge({ status }: { status: string }) {
  const config = statusConfig[status] || statusConfig.active;
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium"
      style={{ background: config.bg, color: config.color }}
    >
      {config.label}
    </span>
  );
}

const ciConfig: Record<string, { icon: string; color: string }> = {
  passed: { icon: "\u2705", color: "#34d399" },
  failed: { icon: "\u274C", color: "#f87171" },
  running: { icon: "\u23F3", color: "#f59e0b" },
  pending: { icon: "\u23F8\uFE0F", color: "#9ca3af" },
};

export function CIStatusIndicator({ status }: { status: string | null }) {
  if (!status) {
    return (
      <span title="CI status not loaded" style={{ color: "#9ca3af" }}>
        —
      </span>
    );
  }
  const config = ciConfig[status] || ciConfig.pending;
  return (
    <span title={`CI: ${status}`} style={{ color: config.color }}>
      {config.icon}
    </span>
  );
}
