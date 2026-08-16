import { AzureBoardConfig, AzureBoardScope, AzurePR, AzureWorkItem } from "@/types/azure";

const org = process.env.AZURE_DEVOPS_ORG;
const project = process.env.AZURE_DEVOPS_PROJECT;
const pat = process.env.AZURE_DEVOPS_PAT;
/** Optional: pin "My tasks" to a specific identity instead of the PAT owner */
const boardUser = process.env.AZURE_DEVOPS_USER_EMAIL;

const API = "api-version=7.1";

function getBaseUrl() {
  if (!org || !project) throw new Error("Azure DevOps not configured");
  return `https://dev.azure.com/${org}/${project}/_apis`;
}

/** `_apis` base for an arbitrary project — boards can live outside AZURE_DEVOPS_PROJECT */
function projectUrl(projectName: string) {
  if (!org) throw new Error("AZURE_DEVOPS_ORG not configured");
  return `https://dev.azure.com/${org}/${encodeURIComponent(projectName)}/_apis`;
}

function orgUrl() {
  if (!org) throw new Error("AZURE_DEVOPS_ORG not configured");
  return `https://dev.azure.com/${org}/_apis`;
}

function getHeaders() {
  if (!pat) throw new Error("AZURE_DEVOPS_PAT not configured");
  const auth = Buffer.from(`:${pat}`).toString("base64");
  return {
    Authorization: `Basic ${auth}`,
    "Content-Type": "application/json",
  };
}

/** Thrown with the HTTP status attached so routes can distinguish auth from config errors */
export class AzureApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "AzureApiError";
  }
}

async function azureFetch(url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init, headers: getHeaders(), cache: "no-store" });
  if (!res.ok) {
    throw new AzureApiError(res.status, `Azure API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export async function listPullRequests(status = "active", top = 50) {
  const base = getBaseUrl();
  const res = await fetch(
    `${base}/git/pullrequests?${API}&$top=${top}&searchCriteria.status=${status}`,
    { headers: getHeaders() }
  );
  if (!res.ok) throw new Error(`Azure API error: ${res.status}`);
  return res.json();
}

export async function getPullRequest(id: number) {
  const base = getBaseUrl();
  const res = await fetch(`${base}/git/pullrequests/${id}?${API}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(`Azure API error: ${res.status}`);
  return res.json();
}

export async function addPRComment(prId: number, content: string) {
  const base = getBaseUrl();
  const res = await fetch(`${base}/git/pullrequests/${prId}/threads?${API}`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      comments: [{ content, commentType: 1 }],
      status: 1,
    }),
  });
  if (!res.ok) throw new Error(`Azure API error: ${res.status}`);
  return res.json();
}

export function isConfigured() {
  return !!(org && project && pat);
}

/** The identity "My PRs" / "My tasks" filters resolve against */
export function getBoardUser() {
  return boardUser ?? null;
}

/* Azure encodes reviewer votes as 10 / 5 / 0 / -5 / -10 */
function normalizeVote(vote: number): AzurePR["reviewers"][number]["vote"] {
  if (vote >= 5) return "approved";
  if (vote <= -10) return "rejected";
  if (vote < 0) return "waiting";
  return "none";
}

type RawIdentity = { displayName?: string; uniqueName?: string };
type RawPullRequest = {
  pullRequestId: number;
  title: string;
  description?: string;
  status: string;
  isDraft?: boolean;
  createdBy?: RawIdentity;
  repository?: { name?: string; project?: { name?: string } };
  sourceRefName?: string;
  targetRefName?: string;
  creationDate: string;
  reviewers?: (RawIdentity & { vote?: number })[];
};

/** Maps the raw Azure PR payload onto the shape the UI renders */
export function normalizePullRequest(raw: RawPullRequest): AzurePR {
  const projectName = raw.repository?.project?.name ?? project ?? "";
  const repoName = raw.repository?.name ?? "";

  return {
    id: raw.pullRequestId,
    title: raw.title,
    description: raw.description ?? "",
    status: (raw.isDraft ? "draft" : raw.status) as AzurePR["status"],
    createdBy: {
      displayName: raw.createdBy?.displayName ?? "Unknown",
      initials: initialsOf(raw.createdBy?.displayName ?? "Unknown"),
      avatarColor: colorFor(raw.createdBy?.uniqueName ?? raw.createdBy?.displayName ?? "?"),
      uniqueName: raw.createdBy?.uniqueName ?? "",
    },
    repository: repoName,
    sourceBranch: (raw.sourceRefName ?? "").replace("refs/heads/", ""),
    targetBranch: (raw.targetRefName ?? "").replace("refs/heads/", ""),
    creationDate: raw.creationDate,
    reviewers: (raw.reviewers ?? []).map((r) => ({
      displayName: r.displayName ?? "Unknown",
      initials: initialsOf(r.displayName ?? "Unknown"),
      avatarColor: colorFor(r.uniqueName ?? r.displayName ?? "?"),
      uniqueName: r.uniqueName ?? "",
      vote: normalizeVote(r.vote ?? 0),
    })),
    // Both need extra per-PR calls; left unfetched rather than guessed.
    ciStatus: null,
    workItems: [],
    filesChanged: null,
    url: `https://dev.azure.com/${org}/${encodeURIComponent(projectName)}/_git/${encodeURIComponent(repoName)}/pullrequest/${raw.pullRequestId}`,
  };
}

/** Boards only need the org + PAT — the project comes from each board's config */
export function isBoardsConfigured() {
  return !!(org && pat);
}

/* ─── Discovery ──────────────────────────────────────────────
   Used by /api/azure-boards/discover so board configs can be
   filled in with names that actually exist in the org.        */

export async function listProjects(): Promise<{ id: string; name: string }[]> {
  const data = await azureFetch(`${orgUrl()}/projects?${API}&$top=200`);
  return (data.value ?? []).map((p: { id: string; name: string }) => ({ id: p.id, name: p.name }));
}

export async function listTeams(projectName: string): Promise<{ id: string; name: string }[]> {
  const data = await azureFetch(`${orgUrl()}/projects/${encodeURIComponent(projectName)}/teams?${API}`);
  return (data.value ?? []).map((t: { id: string; name: string }) => ({ id: t.id, name: t.name }));
}

/** Flattened area paths, e.g. `Wink Frontend\Merchant Portal` */
export async function listAreaPaths(projectName: string, depth = 4): Promise<string[]> {
  const root = await azureFetch(
    `${projectUrl(projectName)}/wit/classificationnodes/areas?${API}&$depth=${depth}`
  );

  const paths: string[] = [];
  const walk = (node: { name: string; children?: unknown[] }, prefix: string) => {
    const path = prefix ? `${prefix}\\${node.name}` : node.name;
    paths.push(path);
    for (const child of (node.children ?? []) as { name: string; children?: unknown[] }[]) {
      walk(child, path);
    }
  };
  walk(root, "");
  return paths;
}

/** Kanban columns configured on a team's board, in board order */
export async function listBoardColumns(projectName: string, team: string): Promise<string[]> {
  const boards = await azureFetch(
    `https://dev.azure.com/${org}/${encodeURIComponent(projectName)}/${encodeURIComponent(team)}/_apis/work/boards?${API}`
  );
  const first = boards.value?.[0];
  if (!first) return [];

  const board = await azureFetch(
    `https://dev.azure.com/${org}/${encodeURIComponent(projectName)}/${encodeURIComponent(team)}/_apis/work/boards/${encodeURIComponent(first.id)}?${API}`
  );
  return (board.columns ?? []).map((c: { name: string }) => c.name);
}

/* ─── Work items ─────────────────────────────────────────── */

/** WIQL string literals are single-quoted; doubling escapes an embedded quote */
function wiqlEscape(value: string) {
  return value.replace(/'/g, "''");
}

function buildWiql(board: AzureBoardConfig, scope: AzureBoardScope, includeClosed: boolean) {
  const clauses = [`[System.TeamProject] = '${wiqlEscape(board.project)}'`];

  if (board.areaPath) {
    clauses.push(`[System.AreaPath] UNDER '${wiqlEscape(board.areaPath)}'`);
  }
  if (board.workItemTypes?.length) {
    const types = board.workItemTypes.map((t) => `'${wiqlEscape(t)}'`).join(", ");
    clauses.push(`[System.WorkItemType] IN (${types})`);
  }
  if (scope === "mine") {
    clauses.push(
      boardUser ? `[System.AssignedTo] = '${wiqlEscape(boardUser)}'` : `[System.AssignedTo] = @Me`
    );
  }
  if (!includeClosed) {
    clauses.push(`[System.State] NOT IN ('Closed', 'Done', 'Removed')`);
  }

  return `SELECT [System.Id] FROM WorkItems WHERE ${clauses.join(" AND ")} ORDER BY [System.ChangedDate] DESC`;
}

const WORK_ITEM_FIELDS = [
  "System.Id",
  "System.Title",
  "System.WorkItemType",
  "System.State",
  "System.AssignedTo",
  "System.AreaPath",
  "System.IterationPath",
  "System.Tags",
  "System.CreatedDate",
  "System.ChangedDate",
  "System.Description",
  "System.Parent",
  "Microsoft.VSTS.Common.Priority",
  "Microsoft.VSTS.Common.BoardColumn",
  "Microsoft.VSTS.Common.AcceptanceCriteria",
  "Microsoft.VSTS.Scheduling.StoryPoints",
];

const AVATAR_COLORS = ["#3b82f6", "#a855f7", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899"];

function initialsOf(displayName: string) {
  return displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function colorFor(key: string) {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

type RawWorkItem = { id: number; fields: Record<string, unknown> };

function normalizeWorkItem(raw: RawWorkItem, board: AzureBoardConfig): AzureWorkItem {
  const f = raw.fields;
  const str = (key: string) => (typeof f[key] === "string" ? (f[key] as string) : "");
  const num = (key: string) => (typeof f[key] === "number" ? (f[key] as number) : null);

  const assigned = f["System.AssignedTo"] as
    | { displayName?: string; uniqueName?: string }
    | undefined;
  const state = str("System.State");
  const tags = str("System.Tags");

  return {
    id: raw.id,
    title: str("System.Title"),
    type: str("System.WorkItemType"),
    state,
    column: str("Microsoft.VSTS.Common.BoardColumn") || state,
    assignedTo: assigned?.displayName
      ? {
          displayName: assigned.displayName,
          initials: initialsOf(assigned.displayName),
          avatarColor: colorFor(assigned.uniqueName ?? assigned.displayName),
          uniqueName: assigned.uniqueName ?? "",
        }
      : null,
    areaPath: str("System.AreaPath"),
    iterationPath: str("System.IterationPath"),
    priority: num("Microsoft.VSTS.Common.Priority"),
    storyPoints: num("Microsoft.VSTS.Scheduling.StoryPoints"),
    tags: tags ? tags.split(";").map((t) => t.trim()).filter(Boolean) : [],
    description: str("System.Description"),
    acceptanceCriteria: str("Microsoft.VSTS.Common.AcceptanceCriteria"),
    createdDate: str("System.CreatedDate"),
    changedDate: str("System.ChangedDate"),
    parentId: num("System.Parent"),
    boardId: board.id,
    project: board.project,
    url: `https://dev.azure.com/${org}/${encodeURIComponent(board.project)}/_workitems/edit/${raw.id}`,
  };
}

export async function getBoardWorkItems(
  board: AzureBoardConfig,
  { scope = "all", includeClosed = false, top = 200 }: {
    scope?: AzureBoardScope;
    includeClosed?: boolean;
    top?: number;
  } = {}
): Promise<AzureWorkItem[]> {
  const base = projectUrl(board.project);

  const wiql = await azureFetch(`${base}/wit/wiql?${API}&$top=${top}`, {
    method: "POST",
    body: JSON.stringify({ query: buildWiql(board, scope, includeClosed) }),
  });

  const ids: number[] = (wiql.workItems ?? []).map((w: { id: number }) => w.id).slice(0, top);
  if (ids.length === 0) return [];

  // workitemsbatch caps at 200 ids per call
  const chunks: number[][] = [];
  for (let i = 0; i < ids.length; i += 200) chunks.push(ids.slice(i, i + 200));

  const batches = await Promise.all(
    chunks.map((chunk) =>
      azureFetch(`${base}/wit/workitemsbatch?${API}`, {
        method: "POST",
        body: JSON.stringify({ ids: chunk, fields: WORK_ITEM_FIELDS }),
      })
    )
  );

  const byId = new Map<number, AzureWorkItem>();
  for (const batch of batches) {
    for (const raw of (batch.value ?? []) as RawWorkItem[]) {
      byId.set(raw.id, normalizeWorkItem(raw, board));
    }
  }

  // WIQL already sorted by changed date — preserve that order
  return ids.map((id) => byId.get(id)).filter((w): w is AzureWorkItem => !!w);
}

export async function getWorkItem(projectName: string, id: number, board: AzureBoardConfig) {
  const raw = (await azureFetch(
    `${projectUrl(projectName)}/wit/workitems/${id}?${API}&$expand=relations`
  )) as RawWorkItem & { relations?: { rel: string; url: string; attributes?: { name?: string } }[] };

  return {
    ...normalizeWorkItem(raw, board),
    relations: (raw.relations ?? []).map((r) => ({
      rel: r.rel,
      url: r.url,
      name: r.attributes?.name ?? "",
    })),
  };
}

export async function getWorkItemComments(projectName: string, id: number) {
  const data = await azureFetch(
    `${projectUrl(projectName)}/wit/workItems/${id}/comments?api-version=7.1-preview.4`
  );
  return (data.comments ?? []).map(
    (c: { id: number; text: string; createdDate: string; createdBy?: { displayName?: string } }) => ({
      id: c.id,
      text: c.text,
      createdDate: c.createdDate,
      author: c.createdBy?.displayName ?? "Unknown",
    })
  );
}

export async function addWorkItemComment(projectName: string, id: number, text: string) {
  return azureFetch(
    `${projectUrl(projectName)}/wit/workItems/${id}/comments?api-version=7.1-preview.4`,
    { method: "POST", body: JSON.stringify({ text }) }
  );
}

export async function updateWorkItemState(projectName: string, id: number, state: string) {
  const res = await fetch(`${projectUrl(projectName)}/wit/workitems/${id}?${API}`, {
    method: "PATCH",
    headers: { ...getHeaders(), "Content-Type": "application/json-patch+json" },
    body: JSON.stringify([{ op: "add", path: "/fields/System.State", value: state }]),
  });
  if (!res.ok) throw new AzureApiError(res.status, `Azure API error: ${res.status}`);
  return res.json();
}
