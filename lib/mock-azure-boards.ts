import { AzureWorkItem } from "@/types/azure";

const ME = {
  displayName: "Vikram Singh",
  initials: "VS",
  avatarColor: "#3b82f6",
  uniqueName: "VSingh@wink.cloud",
};

const PEER = {
  displayName: "Amar Rawat",
  initials: "AR",
  avatarColor: "#a855f7",
  uniqueName: "ARawat@wink.cloud",
};

function item(partial: Partial<AzureWorkItem> & Pick<AzureWorkItem, "id" | "title" | "boardId">): AzureWorkItem {
  return {
    type: "User Story",
    state: "Active",
    column: "Active",
    assignedTo: ME,
    areaPath: "Wink Frontend",
    iterationPath: "Wink Frontend\\Sprint 24",
    priority: 2,
    storyPoints: 3,
    tags: [],
    description: "",
    acceptanceCriteria: "",
    createdDate: "2026-07-20T09:00:00Z",
    changedDate: "2026-07-30T14:00:00Z",
    parentId: null,
    project: "Wink Frontend",
    url: "https://dev.azure.com/payfave",
    ...partial,
  };
}

export const mockWorkItems: Record<string, AzureWorkItem[]> = {
  "merchant-portal": [
    item({
      id: 8412,
      boardId: "merchant-portal",
      title: "Settlement report export times out for 90-day ranges",
      type: "Bug",
      state: "Active",
      column: "Doing",
      priority: 1,
      storyPoints: 5,
      tags: ["reports", "perf"],
      areaPath: "Wink Frontend\\Merchant Portal",
    }),
    item({
      id: 8388,
      boardId: "merchant-portal",
      title: "Merchant onboarding — KYC document upload step",
      column: "Doing",
      tags: ["onboarding"],
      areaPath: "Wink Frontend\\Merchant Portal",
    }),
    item({
      id: 8351,
      boardId: "merchant-portal",
      title: "Add refund reason codes to transaction detail",
      state: "New",
      column: "To Do",
      priority: 3,
      storyPoints: 2,
      areaPath: "Wink Frontend\\Merchant Portal",
    }),
    item({
      id: 8309,
      boardId: "merchant-portal",
      title: "Role-based access for sub-merchant accounts",
      state: "Resolved",
      column: "Code Review",
      assignedTo: PEER,
      storyPoints: 8,
      areaPath: "Wink Frontend\\Merchant Portal",
    }),
  ],
  "wink-login": [
    item({
      id: 8455,
      boardId: "wink-login",
      title: "Passkey fallback when platform authenticator is unavailable",
      column: "Doing",
      priority: 1,
      storyPoints: 5,
      tags: ["webauthn"],
      areaPath: "Wink Frontend\\Wink Login",
    }),
    item({
      id: 8433,
      boardId: "wink-login",
      title: "SDK: session refresh drops custom headers",
      type: "Bug",
      state: "New",
      column: "To Do",
      priority: 2,
      storyPoints: 3,
      areaPath: "Wink Frontend\\Wink Login",
    }),
    item({
      id: 8402,
      boardId: "wink-login",
      title: "Consent screen copy update for EU tenants",
      state: "New",
      column: "To Do",
      assignedTo: PEER,
      priority: 3,
      storyPoints: 1,
      areaPath: "Wink Frontend\\Wink Login",
    }),
  ],
};

export const mockColumns = ["To Do", "Doing", "Code Review", "Done"];
