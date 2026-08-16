export interface JiraUser {
  accountId: string;
  name: string;
  initials: string;
  avatarColor: string;
}

export interface JiraTicket {
  id: string;
  key: string;
  summary: string;
  description: string;
  /** Free-form — this Jira site defines ~28 statuses across its projects */
  status: string;
  /** Jira's coarse bucket, used for colours and filtering */
  statusCategory: "new" | "indeterminate" | "done";
  priority: string;
  type: string;
  assignee: JiraUser | null;
  reporter: JiraUser | null;
  sprint: string;
  storyPoints: number | null;
  dueDate: string | null;
  labels: string[];
  created: string;
  updated: string;
  parentKey: string | null;
  project: { key: string; name: string };
  /** Only populated by the single-issue endpoint; the list view leaves it empty */
  comments: JiraComment[];
  url: string;
}

export interface JiraComment {
  id: string;
  author: JiraUser;
  body: string;
  created: string;
}

export interface JiraProject {
  id: string;
  key: string;
  name: string;
}

export interface JiraTransition {
  id: string;
  name: string;
  /** Status this transition lands on */
  to: string;
}

export interface JiraError {
  status: number;
  message: string;
  /** True when credentials are missing or rejected */
  authFailed?: boolean;
}

export interface JiraResponse {
  tickets: JiraTicket[];
  projects: JiraProject[];
  me: { accountId: string; name: string } | null;
  jql: string;
  mock?: boolean;
  error?: JiraError;
}

export type JiraScope = "mine" | "reported" | "project";

export type JiraFilter = "all" | "todo" | "inprogress" | "done" | "high";
