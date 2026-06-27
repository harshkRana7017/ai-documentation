import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import GithubService from '../services/github.service';
import DocumentationService from '../services/documentation.service';

export function useRepositories() {
  const {
    data: repositories = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['repositories'],
    queryFn: () => GithubService.getRepositories(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  return {
    repositories,
    isLoading,
    error,
    refetch,
  };
}

export function useRepository(id: string | undefined) {
  // Query to get details for a single repository
  const {
    data: repository,
    isLoading: isRepoLoading,
    error: repoError,
  } = useQuery({
    queryKey: ['repositories', id],
    queryFn: () => {
      if (!id) throw new Error('Repository ID is required');
      return GithubService.getRepository(id);
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });

  // Query to get commit list for the repository
  const {
    data: commitsResponse,
    isLoading: isCommitsLoading,
    isFetching: isFetchingCommits,
    error: commitsError,
  } = useQuery({
    queryKey: ['repositories', id, 'commits'],
    queryFn: () => {
      if (!id) throw new Error('Repository ID is required');
      return GithubService.getRepositoryCommits(id);
    },
    enabled: !!id,
    staleTime: 1 * 60 * 1000,
  });

  const commits = commitsResponse?.commits || [];

  // Query to get the documentation history for this repository
  const {
    data: history = [],
    isLoading: isHistoryLoading,
    isFetching: isFetchingHistory,
    error: historyError,
  } = useQuery({
    queryKey: ['repositories', id, 'history'],
    queryFn: () => {
      if (!id) return [];
      return DocumentationService.getDocumentationHistory(id);
    },
    enabled: !!id,
    staleTime: 1 * 60 * 1000,
  });

  return {
    repository,
    commits,
    history,
    isLoading: isRepoLoading || isCommitsLoading || isHistoryLoading,
    error: repoError || commitsError || historyError,
    isRepoLoading,
    isCommitsLoading: isCommitsLoading || isFetchingCommits,
    isHistoryLoading: isHistoryLoading || isFetchingHistory,
  };
}

export function useRefreshRepositoryCommits() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ repoId, limit }: { repoId: string; limit?: number }) => {
      return GithubService.getRepositoryCommits(repoId, limit, true);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['repositories', variables.repoId, 'commits'] });
    },
  });
}
