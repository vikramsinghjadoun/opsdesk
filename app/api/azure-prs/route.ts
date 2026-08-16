import { NextRequest, NextResponse } from "next/server";
import {
  getBoardUser,
  isConfigured,
  listPullRequests,
  normalizePullRequest,
} from "@/lib/azure-devops";
import { mockPRs } from "@/lib/mock-azure";

export async function GET(req: NextRequest) {
  const status = req.nextUrl.searchParams.get("status") || "active";

  if (!isConfigured()) {
    // Return mock data if Azure DevOps is not configured
    return NextResponse.json({ value: mockPRs, count: mockPRs.length, mock: true, me: null });
  }

  try {
    const data = await listPullRequests(status);
    const value = (data.value ?? []).map(normalizePullRequest);
    return NextResponse.json({ value, count: value.length, me: getBoardUser() });
  } catch (error) {
    console.error("Azure DevOps error:", error);
    return NextResponse.json({ value: mockPRs, count: mockPRs.length, mock: true, me: null });
  }
}
