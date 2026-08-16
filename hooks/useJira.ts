import useSWR from "swr";
import { JiraResponse, JiraScope } from "@/types/jira";

const fetcher = async (url: string): Promise<JiraResponse> => {
  const res = await fetch(url);
  return res.json();
};

export function useJira(scope: JiraScope, projectKey?: string) {
  const params = new URLSearchParams({ scope });
  if (projectKey) params.set("project", projectKey);

  const { data, isLoading, mutate } = useSWR(`/api/jira?${params}`, fetcher, {
    refreshInterval: 60000,
    revalidateOnFocus: false,
    keepPreviousData: true,
  });

  return {
    tickets: data?.tickets ?? [],
    projects: data?.projects ?? [],
    me: data?.me ?? null,
    jql: data?.jql ?? "",
    isMock: data?.mock ?? false,
    error: data?.error,
    isLoading,
    mutate,
  };
}
