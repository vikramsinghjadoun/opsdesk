"use client";

import { AzureWorkItem } from "@/types/azure";
import { WorkItemCard } from "./WorkItemCard";

/**
 * Groups work items into the board's Kanban columns. Items whose column isn't
 * in the team's column set (or boards with no team) fall back to grouping by
 * state, appended after the configured columns.
 */
function groupByColumn(items: AzureWorkItem[], columns: string[]) {
  const groups = new Map<string, AzureWorkItem[]>();
  for (const column of columns) groups.set(column, []);

  for (const item of items) {
    const key = item.column || item.state || "Unassigned";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  }

  // Configured columns stay visible when empty so the board keeps its shape;
  // ad-hoc state buckets only appear when something is in them.
  return [...groups.entries()].filter(([column, list]) => columns.includes(column) || list.length > 0);
}

export function WorkItemBoard({
  items,
  columns,
  onSelect,
}: {
  items: AzureWorkItem[];
  columns: string[];
  onSelect: (item: AzureWorkItem) => void;
}) {
  const groups = groupByColumn(items, columns);

  if (items.length === 0) {
    return (
      <div
        className="flex items-center justify-center py-16 text-[13px]"
        style={{ color: "var(--text-muted)" }}
      >
        No work items on this board
      </div>
    );
  }

  return (
    <div className="flex gap-3 p-4 h-full overflow-x-auto">
      {groups.map(([column, list]) => (
        <div key={column} className="flex flex-col w-[280px] shrink-0">
          <div className="flex items-center gap-2 px-1 pb-2 shrink-0">
            <span
              className="text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-muted)" }}
            >
              {column}
            </span>
            <span
              className="text-[10px] font-medium px-1.5 rounded-full"
              style={{ background: "var(--bg-card)", color: "var(--text-secondary)" }}
            >
              {list.length}
            </span>
          </div>
          <div className="flex flex-col gap-2 overflow-y-auto pr-1">
            {list.map((item) => (
              <WorkItemCard key={item.id} item={item} onSelect={onSelect} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
