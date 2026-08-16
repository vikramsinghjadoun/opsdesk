const statusStyles: Record<string, { bg: string; color: string }> = {
  "To Do": { bg: "var(--status-todo-bg)", color: "var(--status-todo-text)" },
  "In Progress": { bg: "var(--status-inprogress-bg)", color: "var(--status-inprogress-text)" },
  "In Review": { bg: "var(--status-inreview-bg)", color: "var(--status-inreview-text)" },
  "Blocked": { bg: "var(--status-blocked-bg)", color: "var(--status-blocked-text)" },
  "Done": { bg: "var(--status-done-bg)", color: "var(--status-done-text)" },
};

/**
 * A real Jira site defines far more statuses than the five above ("In Development",
 * "QA IN TESTING", "Ready for Production"…), so fall back to Jira's own status
 * category when there is no exact match.
 */
const categoryStyles: Record<string, { bg: string; color: string }> = {
  new: statusStyles["To Do"],
  indeterminate: statusStyles["In Progress"],
  done: statusStyles["Done"],
};

export function StatusBadge({
  status,
  category,
}: {
  status: string;
  category?: "new" | "indeterminate" | "done";
}) {
  const style =
    statusStyles[status] ??
    (/block|hold|won'?t/i.test(status) ? statusStyles["Blocked"] : undefined) ??
    (category ? categoryStyles[category] : undefined) ??
    statusStyles["To Do"];

  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap"
      style={{ background: style.bg, color: style.color }}
    >
      {status}
    </span>
  );
}
