This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Azure DevOps Boards

`/boards` pulls work items from Azure Boards. Two things drive it:

**1. Credentials in `.env.local`**

```bash
AZURE_DEVOPS_ORG=payfave
AZURE_DEVOPS_PAT=<pat>              # needs Code (Read) AND Work Items (Read & write)
AZURE_DEVOPS_PROJECT=Wink Frontend  # default project for the Pull Requests panel only
AZURE_DEVOPS_USER_EMAIL=vikram@wink.cloud  # resolves the "My tasks" / "My PRs" filters
```

The PAT scope matters: a Code-only PAT lists projects and PRs fine but returns
`401` on every work item API, and `/boards` silently falls back to demo data.

**2. Board definitions in [`lib/azure-boards.config.ts`](lib/azure-boards.config.ts)**

Each entry is `{ id, name, project, team, areaPath }`. Azure has no "board id"
you can copy from a URL — a board is a project + team, optionally narrowed to an
area path, which is how two logical boards live in one project.

To find the exact names for your org:

```bash
curl localhost:3000/api/azure-boards/discover                        # projects + PAT scope check
curl "localhost:3000/api/azure-boards/discover?project=Wink%20Frontend"  # teams + area paths
```

Copy the strings it returns verbatim into the config. `areaPath` is matched with
`UNDER`, so a parent path picks up all its children.

## JIRA

`/jira` talks to Jira Cloud's REST API v3 directly (no MCP hop). Credentials in
`.env.local`:

```bash
JIRA_BASE_URL=https://payfave.atlassian.net
JIRA_EMAIL=vsingh@wink.cloud    # must be the account the API token was minted on
JIRA_API_TOKEN=<token>          # id.atlassian.com/manage-profile/security/api-tokens
JIRA_PROJECTS=WLGN,MER,MAP,...  # ordering for the project picker; first is default
```

Auth is HTTP Basic with `email:token` — the email is not optional, and a
mismatch surfaces as a 401 banner in the panel.

**Views**: *Assigned to me* / *Reported by me* / *By project*. Note that Jira's
`/rest/api/3/search/jql` endpoint returns nothing for an unbounded query, so
every view builds a bounded JQL clause.

**Actions**: comment, workflow transition, and create — all live. Available
transitions and issue types are read per-issue and per-project rather than
hardcoded, because they vary by project scheme.

**Permissions**: the panel only offers actions the account actually has. Check
with:

```bash
curl -u "$JIRA_EMAIL:$JIRA_API_TOKEN" \
  "$JIRA_BASE_URL/rest/api/3/mypermissions?projectKey=WLGN&permissions=CREATE_ISSUES,ADD_COMMENTS,TRANSITION_ISSUES"
```

Where the account is read-only, Jira returns an empty transition list and the
detail pane says so explicitly.

**Rich text**: API v3 uses Atlassian Document Format. [`lib/jira.ts`](lib/jira.ts)
flattens ADF to plain text on read (`adfToText`) and wraps text back into ADF on
write (`textToAdf`).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
