import React, { useState, useMemo } from 'react';
import { Repository } from '../types';
import RepositoryCard from './RepositoryCard';
import SearchBar from './SearchBar';
import Filters from './Filters';
import EmptyState from './EmptyState';
import LoadingSkeleton from './LoadingSkeleton';

interface RepositoryGridProps {
  repositories: Repository[];
  isLoading: boolean;
  onOpenRepo: (id: string) => void;
}

export function RepositoryGrid({ repositories, isLoading, onOpenRepo }: RepositoryGridProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Compute available languages dynamically for filters
  const languages = useMemo(() => {
    const list = repositories.map((r) => r.language);
    return Array.from(new Set(list)).filter(Boolean);
  }, [repositories]);

  // Status mappings
  const statuses = [
    { value: 'healthy', label: 'Healthy' },
    { value: 'needs_update', label: 'Needs Update' },
    { value: 'missing_docs', label: 'Missing Docs' },
  ];

  // Filtering logic
  const filteredRepositories = useMemo(() => {
    return repositories.filter((repo) => {
      const matchesSearch = repo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        repo.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesLanguage = selectedLanguage === 'All' || repo.language === selectedLanguage;
      
      const matchesStatus = selectedStatus === 'All' || repo.documentationStatus === selectedStatus;

      return matchesSearch && matchesLanguage && matchesStatus;
    });
  }, [repositories, searchQuery, selectedLanguage, selectedStatus]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedLanguage('All');
    setSelectedStatus('All');
  };

  if (isLoading) {
    return <LoadingSkeleton variant="grid" count={6} />;
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Search and Filter panel */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
      </div>

      <Filters
        selectedLanguage={selectedLanguage}
        onLanguageChange={setSelectedLanguage}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        languages={languages}
        statuses={statuses}
      />

      {/* Grid rendering */}
      {filteredRepositories.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRepositories.map((repo) => (
            <RepositoryCard
              key={repo.id}
              repository={repo}
              onOpen={onOpenRepo}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No repositories match your criteria"
          description="Try adjusting your filters or search keywords to find the repository you are looking for."
          actionLabel="Reset Filters"
          onAction={clearFilters}
          variant="search"
        />
      )}
    </div>
  );
}
export default RepositoryGrid;
