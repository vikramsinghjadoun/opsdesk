import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ANTHROPIC_API_KEY: !!process.env.ANTHROPIC_API_KEY,
    AZURE_DEVOPS_PAT: !!process.env.AZURE_DEVOPS_PAT,
    AZURE_DEVOPS_ORG: !!process.env.AZURE_DEVOPS_ORG,
    AZURE_DEVOPS_PROJECT: !!process.env.AZURE_DEVOPS_PROJECT,
    AZURE_DEVOPS_USER_EMAIL: !!process.env.AZURE_DEVOPS_USER_EMAIL,
    JIRA_BASE_URL: !!process.env.JIRA_BASE_URL,
    JIRA_EMAIL: !!process.env.JIRA_EMAIL,
    JIRA_API_TOKEN: !!process.env.JIRA_API_TOKEN,
  });
}
