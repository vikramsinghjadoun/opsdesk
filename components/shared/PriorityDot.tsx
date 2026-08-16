const priorityColors: Record<string, string> = {
  Highest: "var(--priority-high)",
  High: "var(--priority-high)",
  Medium: "var(--priority-medium)",
  Low: "var(--priority-low)",
  Lowest: "var(--priority-low)",
};

export function PriorityDot({ priority }: { priority: string }) {
  return (
    <span
      className="w-2 h-2 rounded-full shrink-0"
      style={{ background: priorityColors[priority] || "var(--priority-low)" }}
      title={`${priority} priority`}
    />
  );
}
