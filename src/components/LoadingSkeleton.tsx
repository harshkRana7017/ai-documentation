import React from 'react';

interface LoadingSkeletonProps {
  variant?: 'grid' | 'card' | 'list' | 'timeline' | 'detail';
  count?: number;
}

export function LoadingSkeleton({ variant = 'card', count = 3 }: LoadingSkeletonProps) {
  const CardSkeleton = () => (
    <div className="p-6 bg-zinc-900 border border-zinc-800 rounded-xl space-y-6 animate-pulse">
      <div className="flex justify-between items-start">
        <div className="h-5 bg-zinc-800 rounded w-1/2" />
        <div className="h-5 bg-zinc-800 rounded-full w-16" />
      </div>
      <div className="space-y-2">
        <div className="h-3 bg-zinc-800 rounded w-full" />
        <div className="h-3 bg-zinc-800 rounded w-5/6" />
      </div>
      <div className="space-y-3">
        <div className="h-2 bg-zinc-800 rounded w-full" />
        <div className="flex justify-between">
          <div className="h-3 bg-zinc-800 rounded w-1/4" />
          <div className="h-3 bg-zinc-800 rounded w-1/4" />
        </div>
      </div>
      <div className="h-8 bg-zinc-800 rounded-lg w-full pt-4" />
    </div>
  );

  const ListSkeleton = () => (
    <div className="flex items-center gap-4 p-4 border border-zinc-800 bg-zinc-900 rounded-lg animate-pulse">
      <div className="w-10 h-10 rounded-full bg-zinc-800" />
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-zinc-800 rounded w-1/3" />
        <div className="h-3 bg-zinc-800 rounded w-1/2" />
      </div>
      <div className="w-20 h-6 bg-zinc-800 rounded-full" />
    </div>
  );

  const TimelineSkeleton = () => (
    <div className="relative pl-8 pb-8 space-y-2 animate-pulse border-l border-zinc-800">
      <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-zinc-800" />
      <div className="flex items-center gap-3">
        <div className="h-4 bg-zinc-800 rounded w-1/4" />
        <div className="h-3 bg-zinc-800 rounded w-12" />
      </div>
      <div className="h-4 bg-zinc-800 rounded w-2/3" />
      <div className="h-10 bg-zinc-800 rounded-lg w-full" />
    </div>
  );

  const DetailSkeleton = () => (
    <div className="space-y-8 animate-pulse">
      <div className="space-y-4">
        <div className="h-8 bg-zinc-800 rounded w-1/3" />
        <div className="h-4 bg-zinc-800 rounded w-1/2" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-32 bg-zinc-900 border border-zinc-800 rounded-xl" />
        <div className="h-32 bg-zinc-900 border border-zinc-800 rounded-xl" />
        <div className="h-32 bg-zinc-900 border border-zinc-800 rounded-xl" />
      </div>
      <div className="h-64 bg-zinc-900 border border-zinc-800 rounded-xl" />
    </div>
  );

  if (variant === 'grid') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: count }).map((_, idx) => (
          <CardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (variant === 'list') {
    return (
      <div className="space-y-4">
        {Array.from({ length: count }).map((_, idx) => (
          <ListSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (variant === 'timeline') {
    return (
      <div className="space-y-6 pl-2">
        {Array.from({ length: count }).map((_, idx) => (
          <TimelineSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (variant === 'detail') {
    return <DetailSkeleton />;
  }

  return (
    <div className="space-y-6">
      {Array.from({ length: count }).map((_, idx) => (
        <CardSkeleton key={idx} />
      ))}
    </div>
  );
}
export default LoadingSkeleton;
