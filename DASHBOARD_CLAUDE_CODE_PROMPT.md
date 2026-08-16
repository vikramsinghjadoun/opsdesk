# 🧠 OpsDesk — AI-Powered Unified Productivity Dashboard
## Complete Claude Code Prompt + Technical Architecture Document

---

## 📋 WHAT YOU GIVE TO CLAUDE CODE (Start Here)

Paste everything from the "CLAUDE CODE PROMPT" section directly into Claude Code as your first message.

---

# ═══════════════════════════════════════════
# CLAUDE CODE PROMPT
# ═══════════════════════════════════════════

```
Build me a full-stack AI-powered productivity dashboard called "OpsDesk" — a single unified 
interface that replaces JIRA, Slack, Outlook, Microsoft Teams, and Azure DevOps as separate 
applications. I should be able to manage my entire workday from this one screen.

## PROJECT OVERVIEW

Name: OpsDesk
Stack: Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui
Theme: Dark, professional, minimal — deep navy/slate with electric blue accents (#0ea5e9)
Target: A single browser tab that replaces 5+ applications

---

## FEATURE SPECIFICATION

### 1. GLOBAL HEADER BAR (always visible, sticky top)

Left side:
- OpsDesk logo + app name

Center:
- Live digital clock (HH:MM:SS, updates every second using setInterval)
- Live date display (Day, DD Month YYYY)

Right side:
- Weather widget for Gurgaon, Haryana, India
  - Fetch from Open-Meteo API (free, no key needed): 
    https://api.open-meteo.com/v1/forecast?latitude=28.4595&longitude=77.0266&current_weather=true&hourly=temperature_2m,relativehumidity_2m,windspeed_10m
  - Show: temperature in °C, weather condition icon (map WMO weather codes to emoji/icon), 
    humidity, wind speed
  - Refresh every 10 minutes
- User avatar/initials badge
- Global notification bell (aggregated count from all connectors)

---

### 2. SIDEBAR NAVIGATION (collapsible, icon + label)

Sections:
- 🏠 Home / Overview (default view)
- 🎫 JIRA — Tickets & Projects  
- 🔀 Azure DevOps — Pull Requests
- 💬 Slack — Messages & Channels
- 📧 Outlook — Email
- 👥 Teams — Meetings & Chat
- 🤖 AI Research — Claude-powered JIRA Intelligence

Each section loads its panel in the main content area.

---

### 3. HOME / OVERVIEW PANEL

A 2x3 grid of summary cards:
- JIRA: Open tickets assigned to me (count + last updated)
- PRs: Open pull requests needing my review (count)
- Slack: Unread messages in @mentions and DMs (count)
- Outlook: Unread emails (count + latest sender)
- Teams: Upcoming meetings today (next meeting countdown)
- AI Tasks: Recently researched JIRA tickets

Each card is clickable and navigates to that section.
Show a "Last synced" timestamp per card.

---

### 4. JIRA PANEL

Layout: Split view — left sidebar (filters/projects), right (ticket list + detail pane)

Features:
A) Ticket List View:
   - Filter by: Status (To Do / In Progress / Done / Blocked), Priority, Assignee, Sprint
   - Sort by: Created, Updated, Priority
   - Inline status badges (color-coded)
   - Ticket card shows: ID, summary, status, priority, assignee avatar, due date
   - Click ticket → opens detail pane on right

B) Ticket Detail Pane:
   - Full ticket info: description, comments, attachments list, linked issues
   - Status change dropdown (calls JIRA API to update)
   - Add comment inline (text area + submit)
   - "🤖 Research with AI" button → passes ticket to AI Research panel

C) Quick Create:
   - Floating "+" button → modal to create new JIRA ticket
   - Fields: Project, Type, Summary, Description, Priority, Assignee

MCP Integration: Use Atlassian MCP server (https://mcp.atlassian.com/v1/mcp)

---

### 5. AZURE DEVOPS — PULL REQUESTS PANEL

Layout: Table view with expandable rows

Features:
A) PR List:
   - My PRs (created by me) | Assigned to me | All active PRs — tabs
   - Columns: PR title, repo, author, reviewers (avatar stack), status, created date, 
     branch info (source → target), CI/CD status indicator
   - Status pills: Active (blue), Completed (green), Abandoned (grey), Draft (yellow)
   - CI checks: ✅ Pass / ❌ Fail / ⏳ Running

B) PR Detail (slide-out panel):
   - Description, linked work items (JIRA tickets if any)
   - Reviewer list with their vote status (Approved / Waiting / Rejected)
   - Files changed count
   - "Open in Azure DevOps" external link
   - Leave a comment
   - Approve / Request Changes buttons

C) Search: Filter PRs by repo, author, status, date range

Integration: Azure DevOps REST API
Base URL: https://dev.azure.com/{organization}/{project}/_apis
Auth: Personal Access Token (PAT) — store in .env as AZURE_DEVOPS_PAT
Endpoints needed:
  - GET /pullrequests — list PRs
  - GET /pullrequests/{id} — detail
  - POST /pullrequests/{id}/reviewers — approve/reject
  - POST /pullrequests/{id}/threads — add comment

---

### 6. SLACK PANEL

Layout: Two-column — channels/DMs list on left, message thread on right

Features:
A) Left column:
   - Search bar for channels/people
   - Section: Direct Messages (unread count badge)
   - Section: Channels (starred first, then alphabetical)
   - Section: Mentions & Reactions

B) Right column (message thread):
   - Message history with avatar, name, timestamp, reactions
   - Message input box with emoji picker button
   - Reply in thread (inline)
   - File attachments preview (images inline, others as link)
   - @mention highlights
   - Unread divider line

C) Notifications:
   - Browser notification for new @mentions

MCP Integration: Use Slack MCP server (https://mcp.slack.com/mcp)

---

### 7. OUTLOOK EMAIL PANEL

Layout: Three-pane — folder tree | email list | email reader

Features:
A) Folder sidebar: Inbox, Sent, Drafts, Starred, Archive — with unread counts
B) Email list: sender name, subject preview, date, read/unread dot, star toggle
C) Email reader:
   - Full email with HTML rendering
   - Reply / Reply All / Forward — opens compose pane
   - Archive / Delete / Move actions
   - Attachment list with download links

D) Compose window:
   - To, CC, BCC fields with autocomplete from contacts
   - Subject + rich text body
   - Attach file
   - Schedule send

MCP Integration: Use Microsoft 365 MCP server (https://microsoft365.mcp.claude.com/mcp)

---

### 8. TEAMS PANEL

Layout: Tabs at top — Chat | Meetings | Channels

Features:
A) Chat tab:
   - Left: DM and group chat list
   - Right: Message thread (same as Slack layout)
   - Reaction support, GIF/file sharing

B) Meetings tab:
   - Today's schedule (timeline view — hour blocks)
   - Upcoming meetings list: title, time, attendees avatar stack, join link
   - "Join Meeting" button (opens Teams link)
   - Meeting notes area (editable, saves locally)

C) Channels tab:
   - Teams → Channels tree
   - Posts feed for selected channel

MCP Integration: Use Microsoft 365 MCP server (https://microsoft365.mcp.claude.com/mcp)

---

### 9. 🤖 AI RESEARCH PANEL (Flagship Feature)

This is the most important panel. It uses Claude AI (claude-sonnet-4-6 via the Anthropic API) 
combined with the Atlassian MCP to give me deep, intelligent insight into JIRA tickets.

Layout: Full-width, chat-like interface with structured output panels

Features:

A) JIRA TICKET INTELLIGENT SEARCH:
   - Large search input: "Search or ask anything about JIRA tickets..."
   - As user types, show live suggestions (ticket IDs, summaries)
   - Search modes (toggle pills):
     * "Ticket ID" — direct lookup by JIRA-123 format
     * "Semantic" — natural language search, AI finds the most relevant tickets
     * "Question" — ask a question, AI researches across tickets and returns answer

B) SEARCH FLOW:
   1. User enters query
   2. Claude calls Atlassian MCP to search/fetch JIRA data
   3. Claude analyzes the ticket(s), linked issues, comments, and history
   4. Claude returns a structured research report

C) RESEARCH REPORT OUTPUT (rendered in a card):
   - 📋 Ticket Summary — plain English summary of what the ticket is about
   - 📊 Current Status Analysis — what's blocking it, what's in progress
   - 🔗 Related Tickets — linked issues, dependencies, duplicates
   - 👥 Stakeholders — who's involved, who last updated, who's the owner
   - 💬 Key Insights from Comments — important discussions summarized
   - ⏱️ Timeline — created → updated → estimated completion
   - 🚨 Risk Flags — overdue? blocked? no assignee? stale?
   - 📝 Suggested Next Actions — AI-generated action items

D) MULTI-TICKET RESEARCH:
   - "Research Sprint" mode — user picks a sprint, AI summarizes ALL tickets
   - Table output: ticket | status | risk | owner | AI note
   - Exportable as markdown

E) ASK QUESTIONS ABOUT A TICKET:
   - After viewing a research report, user can type follow-up questions:
     "Who is the original requester of this ticket?"
     "What was the last discussion about the API changes?"
     "Is this ticket related to the authentication bug we fixed last month?"
   - Claude calls JIRA MCP to gather more data and answers in-context

F) CONVERSATION MEMORY (within session):
   - All research in the current session is retained in conversation history
   - User can reference previous tickets: "Compare that to the one we just looked at"

G) BATCH ACTIONS (AI-assisted):
   - "Update status of all Done tickets in Sprint 42" → AI shows preview → user confirms → 
     Claude calls JIRA MCP to bulk update
   - "Find all tickets assigned to John that are overdue" → renders filtered list

API Call Pattern:
```javascript
const response = await fetch("https://api.anthropic.com/v1/messages", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    system: `You are OpsDesk AI, an intelligent JIRA research assistant. 
    You have access to the Atlassian MCP server and can fetch any JIRA data.
    Always fetch real data before answering. Structure your responses clearly.
    When you find a ticket, always check: linked issues, comments, attachments, 
    history, sprint info, and epic. Never answer from assumption — always verify 
    with live JIRA data first.`,
    messages: conversationHistory,
    mcp_servers: [{
      type: "url",
      url: "https://mcp.atlassian.com/v1/mcp",
      name: "atlassian-mcp"
    }]
  })
});
```

---

## TECHNICAL ARCHITECTURE

### File Structure:
```
opsdesk/
├── app/
│   ├── layout.tsx              # Root layout with sidebar + header
│   ├── page.tsx                # Home/Overview
│   ├── api/
│   │   ├── ai-research/route.ts    # Claude API proxy endpoint
│   │   ├── azure-prs/route.ts      # Azure DevOps proxy
│   │   └── weather/route.ts        # Weather fetch (server-side)
│   ├── jira/page.tsx
│   ├── azure/page.tsx
│   ├── slack/page.tsx
│   ├── outlook/page.tsx
│   ├── teams/page.tsx
│   └── ai-research/page.tsx
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   ├── WeatherWidget.tsx
│   │   └── ClockWidget.tsx
│   ├── jira/
│   │   ├── TicketList.tsx
│   │   ├── TicketDetail.tsx
│   │   ├── TicketCard.tsx
│   │   └── CreateTicketModal.tsx
│   ├── azure/
│   │   ├── PRList.tsx
│   │   ├── PRDetail.tsx
│   │   └── PRStatusBadge.tsx
│   ├── slack/
│   │   ├── ChannelList.tsx
│   │   └── MessageThread.tsx
│   ├── outlook/
│   │   ├── EmailList.tsx
│   │   ├── EmailReader.tsx
│   │   └── ComposeWindow.tsx
│   ├── teams/
│   │   ├── MeetingCalendar.tsx
│   │   └── TeamsChat.tsx
│   ├── ai-research/
│   │   ├── ResearchInput.tsx
│   │   ├── ResearchReport.tsx
│   │   ├── ConversationHistory.tsx
│   │   └── BatchActions.tsx
│   └── shared/
│       ├── StatusBadge.tsx
│       ├── PriorityIcon.tsx
│       ├── UserAvatar.tsx
│       ├── LoadingSpinner.tsx
│       └── EmptyState.tsx
├── hooks/
│   ├── useJira.ts
│   ├── useAzurePRs.ts
│   ├── useSlack.ts
│   ├── useOutlook.ts
│   ├── useTeams.ts
│   ├── useWeather.ts
│   └── useAIResearch.ts
├── lib/
│   ├── mcp-client.ts           # MCP server communication helper
│   ├── azure-devops.ts         # Azure DevOps REST API client
│   ├── claude-api.ts           # Anthropic API client wrapper
│   └── utils.ts
├── types/
│   ├── jira.ts
│   ├── azure.ts
│   ├── slack.ts
│   └── ai-research.ts
├── .env.local                  # All secrets (never commit)
└── package.json
```

### Environment Variables (.env.local):
```
ANTHROPIC_API_KEY=your_key_here
AZURE_DEVOPS_PAT=your_pat_here
AZURE_DEVOPS_ORG=your_org
AZURE_DEVOPS_PROJECT=your_project
NEXT_PUBLIC_APP_NAME=OpsDesk
```

Note: JIRA, Slack, Outlook, Teams all use their respective MCP servers — 
no additional API keys needed beyond MCP auth (handled via Claude.ai connectors).

---

## VISUAL DESIGN SYSTEM

Color Palette:
- Background: #0a0f1e (deep navy)
- Surface: #111827 (card backgrounds)
- Surface Hover: #1f2937
- Border: #1e293b
- Accent Primary: #0ea5e9 (electric blue)
- Accent Secondary: #6366f1 (indigo for AI features)
- Text Primary: #f1f5f9
- Text Secondary: #94a3b8
- Success: #10b981
- Warning: #f59e0b
- Error: #ef4444
- JIRA Blue: #0052cc
- Azure Purple: #0078d4
- Slack Purple: #4a154b → use #611f69
- Teams Blue: #5059c9

Typography:
- Font: Inter (via Google Fonts)
- Mono: JetBrains Mono (for ticket IDs, code, PR branches)
- Scale: 12 / 13 / 14 / 16 / 18 / 24 / 32px

Component Patterns:
- Border radius: 8px cards, 6px inputs, 4px badges
- Shadows: subtle glow on hover (box-shadow: 0 0 0 1px accent)
- Transitions: 150ms ease for all hover states
- Scrollbars: custom thin dark scrollbar (webkit-scrollbar)

---

## IMPLEMENTATION ORDER

Phase 1 — Foundation (do first):
1. Initialize Next.js 14 project with TypeScript + Tailwind + shadcn/ui
2. Build Sidebar + Header layout (sticky, collapsible sidebar)
3. ClockWidget (live time)
4. WeatherWidget (Gurgaon, Open-Meteo API)
5. Home/Overview page with empty cards

Phase 2 — JIRA Integration:
6. JIRA panel with MCP-powered ticket list
7. Ticket detail pane
8. Create ticket modal
9. Status update inline

Phase 3 — AI Research (highest value):
10. /api/ai-research route (Claude API proxy with MCP)
11. ResearchInput component with live ticket suggestions
12. ResearchReport rendered output
13. Conversational follow-up mode

Phase 4 — Azure DevOps:
14. Azure API client (PAT auth)
15. PR list with all tabs
16. PR detail slide-out
17. Approve/comment actions

Phase 5 — Slack, Outlook, Teams:
18. Slack panel via Slack MCP
19. Outlook panel via Microsoft 365 MCP
20. Teams panel via Microsoft 365 MCP

Phase 6 — Polish:
21. Notification aggregation in header
22. Loading skeletons for all panels
23. Error states and empty states
24. Keyboard shortcuts (K for command palette, J/K navigation)
25. Responsive layout (collapse sidebar on smaller screens)

---

## IMPORTANT IMPLEMENTATION NOTES

1. ALL external API calls must go through Next.js API routes (/api/*) — never expose 
   API keys or MCP calls in client-side code.

2. For MCP-powered panels (JIRA, Slack, Outlook, Teams): the Claude API call with MCP 
   servers MUST include a system prompt that tells Claude to ONLY fetch and return 
   structured data — not conversational text. Use JSON output mode.

3. For the AI Research panel: maintain the full conversation history in React state 
   (array of {role, content} objects) and send it with every Claude API call so 
   Claude has context of the entire research session.

4. Weather widget: use the WMO weather interpretation code mapping to show correct icons:
   0=Clear ☀️, 1-3=Partly cloudy ⛅, 45-48=Fog 🌫️, 51-67=Rain 🌧️, 
   71-77=Snow ❄️, 80-82=Showers 🌦️, 95+=Thunderstorm ⛈️

5. Azure DevOps PAT must be base64 encoded in the Authorization header:
   `Authorization: Basic ${Buffer.from(':' + PAT).toString('base64')}`

6. For the clock: use setInterval with 1000ms, always format with padStart(2,'0') 
   for HH:MM:SS. Clean up interval on component unmount.

7. Build all data-fetching hooks with SWR or React Query for automatic revalidation, 
   loading states, and error handling. Revalidation intervals:
   - Weather: 600000ms (10 min)
   - JIRA tickets: 60000ms (1 min)
   - Slack messages: 30000ms (30 sec)
   - Outlook emails: 60000ms (1 min)
   - Azure PRs: 120000ms (2 min)
   - Teams: 30000ms (30 sec)

8. Command palette (⌘K): global search across all connectors — opens a modal that 
   searches JIRA, Slack, email simultaneously and shows results categorized by source.

Now build this complete application. Start with Phase 1 and proceed sequentially. 
Ask me before installing any paid/non-free dependencies. Use only open source packages.
```

---

# ═══════════════════════════════════════════
# TECHNICAL ARCHITECTURE DOCUMENT
# Full Reference for the OpsDesk Dashboard
# ═══════════════════════════════════════════

## 1. SYSTEM OVERVIEW

```
┌─────────────────────────────────────────────────────────────────────┐
│                          BROWSER (OpsDesk)                          │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ HEADER: Clock | Weather (Gurgaon) | Notifications | User     │   │
│  ├──────────┬───────────────────────────────────────────────────┤   │
│  │ SIDEBAR  │           MAIN CONTENT AREA                       │   │
│  │          │                                                   │   │
│  │ 🏠 Home  │  ┌─────────────────────────────────────────────┐ │   │
│  │ 🎫 JIRA  │  │   Active Panel (JIRA / Azure / Slack /      │ │   │
│  │ 🔀 Azure │  │   Outlook / Teams / AI Research)            │ │   │
│  │ 💬 Slack │  │                                             │ │   │
│  │ 📧 Email │  │                                             │ │   │
│  │ 👥 Teams │  └─────────────────────────────────────────────┘ │   │
│  │ 🤖 AI    │                                                   │   │
│  └──────────┴───────────────────────────────────────────────────┤   │
└─────────────────────────────────────────────────────────────────────┘
          │                                    │
          ▼                                    ▼
   Next.js API Routes              Next.js API Routes
   /api/weather                    /api/ai-research
   /api/azure-prs                  /api/mcp-proxy
          │                                    │
          ▼                                    ▼
   ┌────────────┐              ┌───────────────────────────────┐
   │ Open-Meteo │              │       Anthropic Claude API    │
   │ Weather API│              │   claude-sonnet-4-6 + MCP    │
   └────────────┘              └───────────────────────────────┘
                                            │
                    ┌───────────────────────┼───────────────────┐
                    ▼                       ▼                   ▼
             ┌────────────┐        ┌──────────────┐    ┌──────────────┐
             │ Atlassian  │        │   Slack MCP  │    │ Microsoft    │
             │    MCP     │        │              │    │  365 MCP     │
             │ (JIRA+CF)  │        │              │    │(Outlook+Teams│
             └────────────┘        └──────────────┘    └──────────────┘
                    │
          Azure DevOps REST API
          (Direct, PAT auth)
```

---

## 2. MCP SERVER CONFIGURATION

| Connector     | MCP Server URL                                | Auth Method         |
|---------------|-----------------------------------------------|---------------------|
| JIRA          | https://mcp.atlassian.com/v1/mcp              | Claude.ai OAuth     |
| Confluence    | https://mcp.atlassian.com/v1/mcp              | Claude.ai OAuth     |
| Slack         | https://mcp.slack.com/mcp                     | Claude.ai OAuth     |
| Outlook       | https://microsoft365.mcp.claude.com/mcp       | Claude.ai OAuth     |
| Teams         | https://microsoft365.mcp.claude.com/mcp       | Claude.ai OAuth     |
| Azure DevOps  | REST API (direct)                             | PAT in .env         |

---

## 3. DATA FLOW — AI RESEARCH FEATURE

```
User Types Query
      │
      ▼
ResearchInput Component
      │
      ▼
POST /api/ai-research
(Next.js API Route)
      │
      ▼
Anthropic Claude API Call
├── model: claude-sonnet-4-6
├── system: "You are OpsDesk AI Research..."
├── messages: [...conversationHistory, newMessage]
└── mcp_servers: [atlassian-mcp]
      │
      ▼ Claude fetches JIRA data via MCP
┌─────────────────────────────────────┐
│ MCP Tool Calls (internal to Claude) │
│  - searchJiraIssues                 │
│  - getJiraIssue (full detail)       │
│  - getJiraComments                  │
│  - getLinkedIssues                  │
│  - getSprintIssues                  │
└─────────────────────────────────────┘
      │
      ▼
Claude returns structured analysis
      │
      ▼
ResearchReport Component renders:
- Summary card
- Status analysis
- Related tickets
- Stakeholders
- Key insights
- Risk flags
- Next actions
      │
      ▼
Conversation history updated in state
(User can ask follow-up questions)
```

---

## 4. AZURE DEVOPS INTEGRATION DETAIL

```
// lib/azure-devops.ts

const AZURE_BASE = `https://dev.azure.com/${org}/${project}/_apis`;
const AUTH = Buffer.from(`:${process.env.AZURE_DEVOPS_PAT}`).toString('base64');

const headers = {
  'Authorization': `Basic ${AUTH}`,
  'Content-Type': 'application/json'
};

// Key Endpoints:
GET  /git/pullrequests?api-version=7.1&$top=50
GET  /git/pullrequests/{id}?api-version=7.1
GET  /git/pullrequests/{id}/reviewers?api-version=7.1
PUT  /git/pullrequests/{id}/reviewers/{userId}  (approve/reject)
POST /git/pullrequests/{id}/threads?api-version=7.1 (comment)
GET  /build/builds?api-version=7.1  (CI status)
GET  /git/repositories?api-version=7.1 (list repos)
```

---

## 5. WEATHER WIDGET IMPLEMENTATION

```typescript
// components/layout/WeatherWidget.tsx

const GURGAON_LAT = 28.4595;
const GURGAON_LON = 77.0266;

const WEATHER_URL = `https://api.open-meteo.com/v1/forecast
  ?latitude=${GURGAON_LAT}
  &longitude=${GURGAON_LON}
  &current_weather=true
  &hourly=relativehumidity_2m
  &timezone=Asia/Kolkata`;

// WMO Weather Code → Emoji + Label
const WMO_CODES: Record<number, {emoji: string, label: string}> = {
  0:  { emoji: '☀️',  label: 'Clear' },
  1:  { emoji: '🌤️', label: 'Mostly Clear' },
  2:  { emoji: '⛅',  label: 'Partly Cloudy' },
  3:  { emoji: '☁️',  label: 'Overcast' },
  45: { emoji: '🌫️', label: 'Foggy' },
  48: { emoji: '🌫️', label: 'Icy Fog' },
  51: { emoji: '🌦️', label: 'Light Drizzle' },
  61: { emoji: '🌧️', label: 'Light Rain' },
  63: { emoji: '🌧️', label: 'Moderate Rain' },
  65: { emoji: '🌧️', label: 'Heavy Rain' },
  80: { emoji: '🌦️', label: 'Rain Showers' },
  95: { emoji: '⛈️', label: 'Thunderstorm' },
};
```

---

## 6. PACKAGE DEPENDENCIES

```json
{
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "typescript": "^5.4.0",
    "tailwindcss": "^3.4.0",
    "@radix-ui/react-dialog": "latest",
    "@radix-ui/react-dropdown-menu": "latest",
    "@radix-ui/react-tabs": "latest",
    "@radix-ui/react-tooltip": "latest",
    "@radix-ui/react-avatar": "latest",
    "@radix-ui/react-badge": "latest",
    "@radix-ui/react-scroll-area": "latest",
    "swr": "^2.2.0",
    "lucide-react": "^0.383.0",
    "date-fns": "^3.6.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.3.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0"
  }
}
```

---

## 7. AI RESEARCH SYSTEM PROMPT (for /api/ai-research)

```
You are OpsDesk AI — an elite JIRA research assistant embedded in a unified 
productivity dashboard. Your job is to fetch real JIRA data and deliver 
structured, actionable intelligence.

BEHAVIOR RULES:
1. ALWAYS fetch live data from JIRA via the Atlassian MCP before answering.
   Never answer from training knowledge about specific tickets.
2. When given a ticket ID (e.g. ENG-123), fetch: the ticket itself, all 
   comments, linked issues, sprint info, and epic parent.
3. When given a natural language query, search JIRA and identify the most 
   relevant tickets before analyzing them.
4. Structure ALL responses as JSON with these exact keys:
   {
     "summary": "2-3 sentence plain English summary",
     "status_analysis": "what is currently happening",
     "linked_tickets": [{"id": "", "summary": "", "status": ""}],
     "stakeholders": [{"name": "", "role": "", "last_action": ""}],
     "key_insights": ["insight 1", "insight 2"],
     "risk_flags": ["flag 1"] or [],
     "suggested_actions": ["action 1", "action 2"],
     "timeline": {"created": "", "last_updated": "", "due_date": ""}
   }
5. If the user asks a question (not a ticket lookup), answer conversationally 
   but still fetch supporting data from JIRA first.
6. For batch operations, always show a preview list and ask for confirmation 
   before making any write operations.
```

---

## 8. KEYBOARD SHORTCUTS

| Shortcut    | Action                              |
|-------------|-------------------------------------|
| ⌘K          | Open global command palette         |
| ⌘1          | Navigate to Home                    |
| ⌘2          | Navigate to JIRA                    |
| ⌘3          | Navigate to Azure PRs               |
| ⌘4          | Navigate to Slack                   |
| ⌘5          | Navigate to Outlook                 |
| ⌘6          | Navigate to Teams                   |
| ⌘7          | Navigate to AI Research             |
| ⌘N          | Create new JIRA ticket (if in JIRA) |
| /           | Focus search in current panel       |
| Esc         | Close modals / panels               |

---

## 9. KNOWN LIMITATIONS & WORKAROUNDS

| Limitation                          | Workaround                                          |
|-------------------------------------|-----------------------------------------------------|
| Azure DevOps has no MCP server yet  | Use REST API directly with PAT in Next.js API route |
| MCP auth is per-user on Claude.ai   | Panel shows "Connect" button if MCP not authorized  |
| Real-time Slack needs WebSocket     | Poll every 30s; show "Live" indicator when active   |
| Teams file sharing needs Graph API  | Show attachment metadata only, link to Teams app    |
| JIRA attachments binary download    | Link out to JIRA for downloads                      |

---

## 10. SETUP INSTRUCTIONS FOR DEVELOPMENT

```bash
# 1. Create Next.js project
npx create-next-app@latest opsdesk --typescript --tailwind --app --src-dir=no

# 2. Install dependencies
cd opsdesk
npm install swr lucide-react date-fns clsx tailwind-merge
npx shadcn-ui@latest init
npx shadcn-ui@latest add dialog dropdown-menu tabs tooltip avatar badge scroll-area

# 3. Create .env.local
touch .env.local
# Add: ANTHROPIC_API_KEY, AZURE_DEVOPS_PAT, AZURE_DEVOPS_ORG, AZURE_DEVOPS_PROJECT

# 4. Run development server
npm run dev
# Open http://localhost:3000
```

---

## 11. PRODUCTION DEPLOYMENT CHECKLIST

- [ ] All API keys in environment variables (never in code)
- [ ] /api/* routes have rate limiting (use upstash/ratelimit or simple in-memory)
- [ ] Error boundaries around each panel (one broken panel doesn't crash the app)
- [ ] Loading skeletons for all async data
- [ ] Empty states for all lists (0 tickets, 0 PRs, 0 emails)
- [ ] Content Security Policy headers configured in next.config.js
- [ ] AZURE_DEVOPS_PAT is read-only scope only
- [ ] Deploy to Vercel (optimal for Next.js) or self-host with Docker

---

*Document generated for OpsDesk — Unified AI Productivity Dashboard*
*Stack: Next.js 14 + TypeScript + Claude API + Atlassian/Slack/Microsoft MCP*
