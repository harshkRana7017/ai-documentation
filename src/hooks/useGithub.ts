import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import GithubService from '../services/github.service';

export function useGithub() {
  const queryClient = useQueryClient();

  // Query to fetch the authenticated user
  const {
    data: user,
    isLoading: isUserLoading,
    error: userError,
    refetch: refetchUser,
  } = useQuery({
    queryKey: ['github', 'user'],
    queryFn: () => GithubService.getCurrentUser(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Query to check if authenticated
  const {
    data: isAuthenticated = false,
    isLoading: isAuthChecking,
  } = useQuery({
    queryKey: ['github', 'auth-check'],
    queryFn: () => GithubService.isAuthenticated(),
    staleTime: 1 * 60 * 1000,
  });

  // Mutation to connect GitHub
  const connectMutation = useMutation({
    mutationFn: () => GithubService.connect(),
    onSuccess: (newUser) => {
      queryClient.setQueryData(['github', 'user'], newUser);
      queryClient.setQueryData(['github', 'auth-check'], true);
      queryClient.invalidateQueries({ queryKey: ['github'] });
      queryClient.invalidateQueries({ queryKey: ['repositories'] });
    },
  });

  // Mutation to disconnect GitHub
  const disconnectMutation = useMutation({
    mutationFn: () => GithubService.disconnect(),
    onSuccess: () => {
      queryClient.setQueryData(['github', 'user'], null);
      queryClient.setQueryData(['github', 'auth-check'], false);
      queryClient.clear(); // Reset all queries
    },
  });

  return {
    user,
    isAuthenticated,
    isLoading: isUserLoading || isAuthChecking,
    error: userError,
    connect: connectMutation.mutateAsync,
    isConnecting: connectMutation.isPending,
    disconnect: disconnectMutation.mutateAsync,
    isDisconnecting: disconnectMutation.isPending,
    refetchUser,
  };
}
