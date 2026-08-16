export interface AzurePR {
  id: number;
  title: string;
  description: string;
  status: "active" | "completed" | "abandoned" | "draft";
  createdBy: {
    displayName: string;
    initials: string;
    avatarColor: string;
    uniqueName?: string;
  };
  repository: string;
  sourceBranch: string;
  targetBranch: string;
  creationDate: string;
  reviewers: AzureReviewer[];
  /** null when not fetched — the PR list endpoint doesn't carry build status */
  ciStatus: "passed" | "failed" | "running" | "pending" | null;
  workItems: { id: string; title: string }[];
  /** null when not fetched — requires a per-PR iteration call */
  filesChanged: number | null;
  url: string;
}

export interface AzureReviewer {
  displayName: string;
  initials: string;
  avatarColor: string;
  uniqueName?: string;
  vote: "approved" | "waiting" | "rejected" | "none";
}

export type AzurePRTab = "mine" | "assigned" | "all";

/* ─── Boards / Work Items ───────────────────────────────────── */

export interface AzureBoardConfig {
  /** Stable slug used in URLs and API params */
  id: string;
  /** Label shown in the UI */
  name: string;
  /** Azure DevOps project name, exactly as it appears in the org */
  project: string;
  /** Team that owns the board. Needed for columns/iterations. */
  team?: string;
  /** Optional area path filter, e.g. `Wink Frontend\Merchant Portal` */
  areaPath?: string;
  /** Restrict to specific work item types. Defaults to all. */
  workItemTypes?: string[];
  accent?: string;
}

export interface AzureWorkItem {
  id: number;
  title: string;
  type: string;
  state: string;
  /** Kanban column, falls back to `state` when the board has no column field */
  column: string;
  assignedTo: {
    displayName: string;
    initials: string;
    avatarColor: string;
    uniqueName: string;
  } | null;
  areaPath: string;
  iterationPath: string;
  priority: number | null;
  storyPoints: number | null;
  tags: string[];
  description: string;
  acceptanceCriteria: string;
  createdDate: string;
  changedDate: string;
  parentId: number | null;
  boardId: string;
  project: string;
  url: string;
}

export interface AzureBoardsResponse {
  boards: AzureBoardConfig[];
  board: AzureBoardConfig;
  columns: string[];
  workItems: AzureWorkItem[];
  mock?: boolean;
  /** Populated when the live call failed so the UI can explain why */
  error?: AzureBoardsError;
}

export interface AzureBoardsError {
  status: number;
  message: string;
  /** Set when the PAT is missing the Work Items scope */
  missingScope?: boolean;
}

export type AzureBoardScope = "mine" | "all";

