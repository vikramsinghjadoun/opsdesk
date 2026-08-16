import useSWR from "swr";
import { AzureBoardScope, AzureBoardsResponse } from "@/types/azure";
import { AZURE_BOARDS } from "@/lib/azure-boards.config";

const fetcher = async (url: string): Promise<AzureBoardsResponse> => {
  const res = await fetch(url);
  return res.json();
};

export function useAzureBoards(boardId: string, scope: AzureBoardScope, includeClosed = false) {
  const key = `/api/azure-boards?board=${boardId}&scope=${scope}&includeClosed=${includeClosed}`;

  const { data, isLoading, mutate } = useSWR(key, fetcher, {
    refreshInterval: 180000,
    revalidateOnFocus: false,
    keepPreviousData: true,
  });

  return {
    boards: data?.boards ?? AZURE_BOARDS,
    board: data?.board,
    columns: data?.columns ?? [],
    workItems: data?.workItems ?? [],
    isMock: data?.mock ?? false,
    error: data?.error,
    isLoading,
    mutate,
  };
}
