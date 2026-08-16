import useSWR from "swr";
import { AzurePR } from "@/types/azure";
import { mockPRs } from "@/lib/mock-azure";

const fetcher = async (
  url: string
): Promise<{ value: AzurePR[]; mock?: boolean; me?: string | null }> => {
  const res = await fetch(url);
  return res.json();
};

export function useAzurePRs() {
  const { data, ...rest } = useSWR("/api/azure-prs", fetcher, {
    refreshInterval: 120000,
    revalidateOnFocus: false,
    fallbackData: { value: mockPRs, mock: true, me: null },
  });

  return {
    prs: data?.value || [],
    isMock: data?.mock || false,
    /** Configured AZURE_DEVOPS_USER_EMAIL, used to resolve the "mine" tabs */
    me: data?.me ?? null,
    ...rest,
  };
}
