import { AzureBoardConfig } from "@/types/azure";

/**
 * Boards surfaced in OpsDesk.
 *
 * `project` and `team` must match Azure DevOps exactly — hit
 * `/api/azure-boards/discover` (or the /setup page) to list the real names,
 * area paths and iterations for the org in AZURE_DEVOPS_ORG.
 *
 * `areaPath` is optional. Leave it undefined to pull the whole team board;
 * set it to scope the board down to one area (this is how two logical boards
 * can live inside a single Azure DevOps project + team).
 */
export const AZURE_BOARDS: AzureBoardConfig[] = [
  {
    id: "merchant-portal",
    name: "Merchant Portal",
    project: "Wink Frontend",
    team: "Wink Frontend Team",
    areaPath: "Wink Frontend\\Merchant Portal",
    accent: "#3b82f6",
  },
  {
    id: "wink-login",
    name: "Wink Login",
    project: "Wink Frontend",
    team: "Wink Frontend Team",
    areaPath: "Wink Frontend\\Wink Login",
    accent: "#a855f7",
  },
];

export function getBoardConfig(id: string | null | undefined) {
  if (!id) return AZURE_BOARDS[0];
  return AZURE_BOARDS.find((b) => b.id === id) ?? AZURE_BOARDS[0];
}
