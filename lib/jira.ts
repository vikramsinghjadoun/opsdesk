import { JiraComment, JiraProject, JiraScope, JiraTicket, JiraTransition } from "@/types/jira";

const baseUrl = process.env.JIRA_BASE_URL?.replace(/\/$/, "");
const email = process.env.JIRA_EMAIL;
const token = process.env.JIRA_API_TOKEN;

export function isJiraConfigured() {
  return !!(baseUrl && email && token);
}

/** Project keys offered in the panel's picker; first entry is the default */
export function getConfiguredProjects(): string[] {
  return (process.env.JIRA_PROJECTS ?? "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
}

export class JiraApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "JiraApiError";
  }
}

function headers() {
  const auth = Buffer.from(`${email}:${token}`).toString("base64");
  return {
    Authorization: `Basic ${auth}`,
    Accept: "application/json",
    "Content-Type": "application/json",
  };
}

async function jiraFetch(path: string, init?: RequestInit) {
  if (!isJiraConfigured()) throw new JiraApiError(0, "JIRA is not configured");

  const res = await fetch(`${baseUrl}${path}`, { ...init, headers: headers(), cache: "no-store" });
  if (!res.ok) {
    const body = await res.text();
    // Jira returns its own errorMessages array — surface the first one, it's usually actionable
    let detail = `${res.status} ${res.statusText}`;
    try {
      const parsed = JSON.parse(body);
      const messages = [...(parsed.errorMessages ?? []), ...Object.values(parsed.errors ?? {})];
      if (messages.length) detail = messages.join("; ");
    } catch {
      /* non-JSON error body — keep the status line */
    }
    throw new JiraApiError(res.status, detail);
  }
  return res.status === 204 ? null : res.json();
}

/* ─── Atlassian Document Format ─────────────────────────────── */

type AdfNode = {
  type?: string;
  text?: string;
  content?: AdfNode[];
  attrs?: Record<string, unknown>;
};

/** Flattens ADF (API v3's rich-text format) into readable plain text */
export function adfToText(node: AdfNode | string | null | undefined): string {
  if (!node) return "";
  if (typeof node === "string") return node;

  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  if (node.type === "mention") return `@${node.attrs?.text ?? ""}`;
  if (node.type === "emoji") return String(node.attrs?.shortName ?? "");
  if (node.type === "inlineCard") return String(node.attrs?.url ?? "");

  const inner = (node.content ?? []).map(adfToText).join("");

  switch (node.type) {
    case "paragraph":
    case "heading":
    case "codeBlock":
    case "blockquote":
      return `${inner}\n`;
    case "listItem":
      return `• ${inner}`;
    case "bulletList":
    case "orderedList":
      return inner;
    default:
      return inner;
  }
}

/** Wraps plain text back into ADF for writes (descriptions, comments) */
export function textToAdf(text: string) {
  const paragraphs = text.split(/\n{2,}/).filter((p) => p.trim());
  return {
    type: "doc",
    version: 1,
    content: (paragraphs.length ? paragraphs : [text]).map((p) => ({
      type: "paragraph",
      content: p.trim() ? [{ type: "text", text: p }] : [],
    })),
  };
}

/* ─── Normalization ─────────────────────────────────────────── */

const AVATAR_COLORS = ["#3b82f6", "#a855f7", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899"];

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function colorFor(key: string) {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

type RawUser = { accountId?: string; displayName?: string; emailAddress?: string };

function normalizeUser(user: RawUser | null | undefined) {
  if (!user?.displayName) return null;
  return {
    accountId: user.accountId ?? "",
    name: user.displayName,
    initials: initialsOf(user.displayName),
    avatarColor: colorFor(user.accountId ?? user.displayName),
  };
}

const SPRINT_FIELD = "customfield_10020";
const STORY_POINTS_FIELD = "customfield_10026";

export const ISSUE_FIELDS = [
  "summary",
  "description",
  "status",
  "priority",
  "issuetype",
  "assignee",
  "reporter",
  "duedate",
  "labels",
  "created",
  "updated",
  "project",
  "parent",
  SPRINT_FIELD,
  STORY_POINTS_FIELD,
].join(",");

type RawIssue = { id: string; key: string; fields: Record<string, unknown> };

export function normalizeIssue(raw: RawIssue): JiraTicket {
  const f = raw.fields;
  const status = f.status as { name?: string; statusCategory?: { key?: string } } | undefined;
  const sprints = f[SPRINT_FIELD] as { name?: string; state?: string }[] | undefined;
  // A ticket can carry several sprints; the active one is what matters here
  const sprint = sprints?.find((s) => s.state === "active") ?? sprints?.[sprints.length - 1];
  const project = f.project as { key?: string; name?: string } | undefined;

  return {
    id: raw.id,
    key: raw.key,
    summary: (f.summary as string) ?? "",
    description: adfToText(f.description as AdfNode),
    status: status?.name ?? "Unknown",
    statusCategory: (status?.statusCategory?.key ?? "new") as JiraTicket["statusCategory"],
    priority: ((f.priority as { name?: string })?.name ?? "Medium") as string,
    type: ((f.issuetype as { name?: string })?.name ?? "Task") as string,
    assignee: normalizeUser(f.assignee as RawUser),
    reporter: normalizeUser(f.reporter as RawUser),
    sprint: sprint?.name ?? "",
    storyPoints: typeof f[STORY_POINTS_FIELD] === "number" ? (f[STORY_POINTS_FIELD] as number) : null,
    dueDate: (f.duedate as string) ?? null,
    labels: (f.labels as string[]) ?? [],
    created: (f.created as string) ?? "",
    updated: (f.updated as string) ?? "",
    parentKey: (f.parent as { key?: string })?.key ?? null,
    project: { key: project?.key ?? "", name: project?.name ?? "" },
    comments: [],
    url: `${baseUrl}/browse/${raw.key}`,
  };
}

/* ─── Reads ─────────────────────────────────────────────────── */

export async function getCurrentUser() {
  const me = await jiraFetch("/rest/api/3/myself");
  return {
    accountId: me.accountId as string,
    name: me.displayName as string,
    email: me.emailAddress as string | undefined,
  };
}

export async function listProjects(): Promise<JiraProject[]> {
  const data = await jiraFetch("/rest/api/3/project/search?maxResults=100&orderBy=key");
  return (data.values ?? []).map((p: { id: string; key: string; name: string }) => ({
    id: p.id,
    key: p.key,
    name: p.name,
  }));
}

/**
 * Builds the JQL for a panel view. Note that Jira's `/search/jql` endpoint
 * returns nothing for an unbounded query, so there is always a bounded clause.
 */
export function buildJql(scope: JiraScope, projectKey?: string) {
  const clauses: string[] = [];

  if (scope === "mine") clauses.push("assignee = currentUser()");
  else if (scope === "reported") clauses.push("reporter = currentUser()");

  // Guard against the unbounded case: scope "project" before a project loads
  const project = projectKey || (scope === "project" ? getConfiguredProjects()[0] : undefined);
  if (project) clauses.push(`project = "${project.replace(/"/g, '\\"')}"`);

  if (clauses.length === 0) clauses.push("assignee = currentUser()");

  return `${clauses.join(" AND ")} ORDER BY updated DESC`;
}

export async function searchIssues(jql: string, maxResults = 100): Promise<JiraTicket[]> {
  const params = new URLSearchParams({
    jql,
    maxResults: String(maxResults),
    fields: ISSUE_FIELDS,
  });
  const data = await jiraFetch(`/rest/api/3/search/jql?${params}`);
  return (data.issues ?? []).map(normalizeIssue);
}

export async function getIssue(key: string): Promise<JiraTicket> {
  const raw = await jiraFetch(`/rest/api/3/issue/${encodeURIComponent(key)}?fields=${ISSUE_FIELDS}`);
  return normalizeIssue(raw);
}

export async function getComments(key: string): Promise<JiraComment[]> {
  const data = await jiraFetch(
    `/rest/api/3/issue/${encodeURIComponent(key)}/comment?orderBy=created&maxResults=50`
  );
  return (data.comments ?? []).map(
    (c: { id: string; body: AdfNode; created: string; author?: RawUser }) => ({
      id: c.id,
      body: adfToText(c.body),
      created: c.created,
      author: normalizeUser(c.author) ?? {
        accountId: "",
        name: "Unknown",
        initials: "?",
        avatarColor: "#64748b",
      },
    })
  );
}

export async function getTransitions(key: string): Promise<JiraTransition[]> {
  const data = await jiraFetch(`/rest/api/3/issue/${encodeURIComponent(key)}/transitions`);
  return (data.transitions ?? []).map((t: { id: string; name: string; to?: { name?: string } }) => ({
    id: t.id,
    name: t.name,
    to: t.to?.name ?? t.name,
  }));
}

export async function getCreateMeta(projectKey: string) {
  const data = await jiraFetch(
    `/rest/api/3/issue/createmeta/${encodeURIComponent(projectKey)}/issuetypes?maxResults=50`
  );
  return (data.issueTypes ?? data.values ?? [])
    .filter((t: { subtask?: boolean }) => !t.subtask)
    .map((t: { id: string; name: string }) => ({ id: t.id, name: t.name }));
}

/* ─── Writes ────────────────────────────────────────────────── */

export async function addComment(key: string, text: string) {
  return jiraFetch(`/rest/api/3/issue/${encodeURIComponent(key)}/comment`, {
    method: "POST",
    body: JSON.stringify({ body: textToAdf(text) }),
  });
}

export async function transitionIssue(key: string, transitionId: string) {
  return jiraFetch(`/rest/api/3/issue/${encodeURIComponent(key)}/transitions`, {
    method: "POST",
    body: JSON.stringify({ transition: { id: transitionId } }),
  });
}

export async function assignIssue(key: string, accountId: string | null) {
  return jiraFetch(`/rest/api/3/issue/${encodeURIComponent(key)}/assignee`, {
    method: "PUT",
    body: JSON.stringify({ accountId }),
  });
}

export async function createIssue(input: {
  projectKey: string;
  summary: string;
  description?: string;
  issueType: string;
  priority?: string;
  assignToMe?: boolean;
}) {
  const fields: Record<string, unknown> = {
    project: { key: input.projectKey },
    summary: input.summary,
    issuetype: { name: input.issueType },
  };

  if (input.description?.trim()) fields.description = textToAdf(input.description);
  if (input.priority) fields.priority = { name: input.priority };
  if (input.assignToMe) fields.assignee = { accountId: (await getCurrentUser()).accountId };

  return jiraFetch("/rest/api/3/issue", {
    method: "POST",
    body: JSON.stringify({ fields }),
  });
}
