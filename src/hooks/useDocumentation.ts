import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import DocumentationService from '../services/documentation.service';

export function useDocumentation(repoId: string | undefined) {
  const queryClient = useQueryClient();

  // Mutation to request AI generation of a document
  const generateMutation = useMutation({
    mutationFn: () => {
      if (!repoId) throw new Error('Repository ID is required');
      return DocumentationService.generateReport(repoId);
    },
    onSettled: () => {
      // Invalidate related caches to refresh history lists regardless of success/failure
      queryClient.invalidateQueries({ queryKey: ['documentation', 'history', repoId] });
      queryClient.invalidateQueries({ queryKey: ['repositories', repoId, 'history'] });
      queryClient.invalidateQueries({ queryKey: ['repositories'] });
    },
  });

  return {
    generateReport: generateMutation.mutateAsync,
    isGenerating: generateMutation.isPending,
  };
}

export function useDocumentationHistory(repoId?: string) {
  const {
    data: history = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['documentation', 'history', repoId || 'global'],
    queryFn: () => DocumentationService.getDocumentationHistory(repoId),
    staleTime: 1 * 60 * 1000,
  });

  return {
    history,
    isLoading,
    error,
  };
}

export function useDocumentationItem(repoId: string | undefined, documentationId: string | undefined) {
  const {
    data: documentationItem,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['documentation', 'item', repoId, documentationId],
    queryFn: () => {
      if (!repoId || !documentationId) throw new Error('Repository ID and Documentation ID are required');
      return DocumentationService.getHistoryItem(repoId, documentationId);
    },
    enabled: !!repoId && !!documentationId,
    staleTime: 5 * 60 * 1000,
  });

  return {
    documentationItem,
    isLoading,
    error,
  };
}

export default useDocumentation;
