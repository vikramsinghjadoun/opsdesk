import { JiraTicket, JiraUser } from "@/types/jira";

/** Shape the demo fixtures are written in — real Jira carries more fields */
interface RawMockTicket {
  id: string;
  key: string;
  summary: string;
  description: string;
  status: string;
  priority: string;
  assignee: { name: string; initials: string; avatarColor: string };
  reporter: { name: string; initials: string };
  sprint: string;
  dueDate: string;
  created: string;
  updated: string;
  type: string;
  comments: {
    id: string;
    author: { name: string; initials: string; avatarColor: string };
    body: string;
    created: string;
  }[];
}

const rawMockTickets: RawMockTicket[] = [
  {
    id: "1",
    key: "OPS-241",
    summary: "Implement push notification service for mobile app",
    description:
      "We need to implement a push notification service that handles both iOS (APNs) and Android (FCM) platforms. The service should support rich notifications with images, action buttons, and deep linking. It should also handle notification preferences per user and provide analytics on delivery rates and open rates.",
    status: "In Progress",
    priority: "High",
    assignee: { name: "Arjun Reddy", initials: "AR", avatarColor: "#a855f7" },
    reporter: { name: "Priya Sharma", initials: "PS" },
    sprint: "Sprint 42",
    dueDate: "2026-07-15",
    created: "2026-06-15",
    updated: "2026-06-28",
    type: "Story",
    comments: [
      {
        id: "c1",
        author: { name: "Priya Sharma", initials: "PS", avatarColor: "#4f8ef7" },
        body: "Can we prioritize the iOS implementation first? We have more iOS users currently.",
        created: "2026-06-20T10:30:00Z",
      },
      {
        id: "c2",
        author: { name: "Arjun Reddy", initials: "AR", avatarColor: "#a855f7" },
        body: "Agreed. I'll start with APNs integration. Should have a working prototype by end of week.",
        created: "2026-06-20T14:15:00Z",
      },
      {
        id: "c3",
        author: { name: "Dev Kumar", initials: "DK", avatarColor: "#10b981" },
        body: "Make sure to handle the notification permission flow properly. We had issues with this in the previous release.",
        created: "2026-06-22T09:00:00Z",
      },
    ],
  },
  {
    id: "2",
    key: "OPS-239",
    summary: "Fix authentication token refresh race condition",
    description:
      "There is a race condition in the token refresh logic where multiple concurrent API calls can trigger simultaneous refresh requests, leading to invalid tokens and user logouts. Need to implement a mutex/queue pattern for token refresh.",
    status: "In Review",
    priority: "High",
    assignee: { name: "Vikram Singh", initials: "VS", avatarColor: "#f59e0b" },
    reporter: { name: "Arjun Reddy", initials: "AR" },
    sprint: "Sprint 42",
    dueDate: "2026-07-05",
    created: "2026-06-10",
    updated: "2026-06-27",
    type: "Bug",
    comments: [
      {
        id: "c4",
        author: { name: "Vikram Singh", initials: "VS", avatarColor: "#f59e0b" },
        body: "PR is up. Used a semaphore pattern to queue refresh requests. All existing tests pass.",
        created: "2026-06-27T16:00:00Z",
      },
    ],
  },
  {
    id: "3",
    key: "OPS-238",
    summary: "Design system — dark mode color tokens update",
    description:
      "Update the design system color tokens to support the new dark mode palette. This includes updating all component variants, ensuring WCAG AA contrast ratios, and documenting the new token structure.",
    status: "Done",
    priority: "Medium",
    assignee: { name: "Neha Patel", initials: "NP", avatarColor: "#ec4899" },
    reporter: { name: "Arjun Reddy", initials: "AR" },
    sprint: "Sprint 42",
    dueDate: "2026-06-25",
    created: "2026-06-05",
    updated: "2026-06-24",
    type: "Task",
    comments: [],
  },
  {
    id: "4",
    key: "OPS-237",
    summary: "API rate limiting middleware for public endpoints",
    description:
      "Implement rate limiting middleware using Redis-backed sliding window algorithm. Configure per-endpoint limits and return proper 429 responses with Retry-After headers.",
    status: "Blocked",
    priority: "High",
    assignee: { name: "Rahul Gupta", initials: "RG", avatarColor: "#ef4444" },
    reporter: { name: "Dev Kumar", initials: "DK" },
    sprint: "Sprint 42",
    dueDate: "2026-07-10",
    created: "2026-06-12",
    updated: "2026-06-26",
    type: "Story",
    comments: [
      {
        id: "c5",
        author: { name: "Rahul Gupta", initials: "RG", avatarColor: "#ef4444" },
        body: "Blocked on Redis cluster setup. DevOps team is working on it — ETA is next Tuesday.",
        created: "2026-06-26T11:30:00Z",
      },
    ],
  },
  {
    id: "5",
    key: "OPS-236",
    summary: "Implement user activity feed with real-time updates",
    description:
      "Build an activity feed component that shows user actions across the platform. Use WebSocket connections for real-time updates. Include filtering by activity type and date range.",
    status: "To Do",
    priority: "Medium",
    assignee: { name: "Arjun Reddy", initials: "AR", avatarColor: "#a855f7" },
    reporter: { name: "Priya Sharma", initials: "PS" },
    sprint: "Sprint 42",
    dueDate: "2026-07-20",
    created: "2026-06-18",
    updated: "2026-06-18",
    type: "Story",
    comments: [],
  },
  {
    id: "6",
    key: "OPS-235",
    summary: "Migrate database queries to use connection pooling",
    description:
      "Current database connections are created per-request. Need to implement connection pooling to improve performance and reduce database server load.",
    status: "In Progress",
    priority: "Medium",
    assignee: { name: "Dev Kumar", initials: "DK", avatarColor: "#10b981" },
    reporter: { name: "Vikram Singh", initials: "VS" },
    sprint: "Sprint 42",
    dueDate: "2026-07-08",
    created: "2026-06-14",
    updated: "2026-06-28",
    type: "Task",
    comments: [
      {
        id: "c6",
        author: { name: "Dev Kumar", initials: "DK", avatarColor: "#10b981" },
        body: "Started with pgBouncer config. Testing with production-like load right now.",
        created: "2026-06-28T08:45:00Z",
      },
    ],
  },
  {
    id: "7",
    key: "OPS-234",
    summary: "Add E2E tests for checkout flow",
    description:
      "Write comprehensive end-to-end tests for the entire checkout flow including cart management, address selection, payment processing, and order confirmation.",
    status: "To Do",
    priority: "Low",
    assignee: { name: "Neha Patel", initials: "NP", avatarColor: "#ec4899" },
    reporter: { name: "Rahul Gupta", initials: "RG" },
    sprint: "Sprint 42",
    dueDate: "2026-07-25",
    created: "2026-06-20",
    updated: "2026-06-20",
    type: "Task",
    comments: [],
  },
  {
    id: "8",
    key: "OPS-233",
    summary: "Optimize image loading with lazy loading and WebP",
    description:
      "Implement progressive image loading with blur placeholders, lazy loading for below-the-fold images, and automatic WebP conversion for supported browsers.",
    status: "In Progress",
    priority: "Medium",
    assignee: { name: "Priya Sharma", initials: "PS", avatarColor: "#4f8ef7" },
    reporter: { name: "Neha Patel", initials: "NP" },
    sprint: "Sprint 42",
    dueDate: "2026-07-12",
    created: "2026-06-16",
    updated: "2026-06-29",
    type: "Story",
    comments: [],
  },
  {
    id: "9",
    key: "OPS-232",
    summary: "Set up monitoring dashboards for microservices",
    description:
      "Create Grafana dashboards for all microservices covering request latency, error rates, throughput, and resource utilization. Set up alerting rules for SLA violations.",
    status: "In Review",
    priority: "High",
    assignee: { name: "Vikram Singh", initials: "VS", avatarColor: "#f59e0b" },
    reporter: { name: "Dev Kumar", initials: "DK" },
    sprint: "Sprint 42",
    dueDate: "2026-07-03",
    created: "2026-06-08",
    updated: "2026-06-29",
    type: "Task",
    comments: [
      {
        id: "c7",
        author: { name: "Dev Kumar", initials: "DK", avatarColor: "#10b981" },
        body: "Dashboards look great. Can we add p99 latency panels as well?",
        created: "2026-06-29T10:00:00Z",
      },
    ],
  },
  {
    id: "10",
    key: "OPS-231",
    summary: "Implement SSO with Azure AD for enterprise clients",
    description:
      "Add SAML 2.0 and OIDC support for enterprise SSO via Azure Active Directory. Include tenant-level configuration, role mapping, and automatic user provisioning.",
    status: "To Do",
    priority: "High",
    assignee: { name: "Rahul Gupta", initials: "RG", avatarColor: "#ef4444" },
    reporter: { name: "Arjun Reddy", initials: "AR" },
    sprint: "Sprint 42",
    dueDate: "2026-07-30",
    created: "2026-06-22",
    updated: "2026-06-22",
    type: "Epic",
    comments: [],
  },
  {
    id: "11",
    key: "OPS-230",
    summary: "Fix memory leak in WebSocket connection handler",
    description:
      "Memory usage grows linearly over time due to WebSocket event listeners not being properly cleaned up on disconnect. Need to audit all event handlers and implement proper cleanup.",
    status: "In Progress",
    priority: "High",
    assignee: { name: "Dev Kumar", initials: "DK", avatarColor: "#10b981" },
    reporter: { name: "Vikram Singh", initials: "VS" },
    sprint: "Sprint 42",
    dueDate: "2026-07-02",
    created: "2026-06-19",
    updated: "2026-06-29",
    type: "Bug",
    comments: [
      {
        id: "c8",
        author: { name: "Dev Kumar", initials: "DK", avatarColor: "#10b981" },
        body: "Found the leak — event listeners in the subscription manager. Fix incoming.",
        created: "2026-06-29T14:30:00Z",
      },
    ],
  },
  {
    id: "12",
    key: "OPS-229",
    summary: "Add multi-language support (i18n) for mobile app",
    description:
      "Implement internationalization support for Hindi, Tamil, Telugu, and Kannada. Set up translation workflow with external translators and implement language switching in the app.",
    status: "To Do",
    priority: "Low",
    assignee: { name: "Priya Sharma", initials: "PS", avatarColor: "#4f8ef7" },
    reporter: { name: "Priya Sharma", initials: "PS" },
    sprint: "Sprint 42",
    dueDate: "2026-08-01",
    created: "2026-06-25",
    updated: "2026-06-25",
    type: "Story",
    comments: [],
  },
];

const STATUS_CATEGORY: Record<string, JiraTicket["statusCategory"]> = {
  "To Do": "new",
  "In Progress": "indeterminate",
  "In Review": "indeterminate",
  Blocked: "indeterminate",
  Done: "done",
};

function mockUser(u: { name: string; initials: string; avatarColor?: string }): JiraUser {
  return {
    accountId: `mock-${u.initials}`,
    name: u.name,
    initials: u.initials,
    avatarColor: u.avatarColor ?? "#64748b",
  };
}

/** Demo fallback, used only when JIRA credentials are absent or rejected */
export const mockTickets: JiraTicket[] = rawMockTickets.map((t) => ({
  ...t,
  statusCategory: STATUS_CATEGORY[t.status] ?? "new",
  assignee: mockUser(t.assignee),
  reporter: mockUser(t.reporter),
  storyPoints: null,
  labels: [],
  parentKey: null,
  project: { key: "OPS", name: "OpsDesk Demo" },
  url: `https://example.atlassian.net/browse/${t.key}`,
  comments: t.comments.map((c) => ({ ...c, author: mockUser(c.author) })),
}));
