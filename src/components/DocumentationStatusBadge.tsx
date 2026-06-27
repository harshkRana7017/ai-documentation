import React from 'react';
import { ShieldCheck, AlertTriangle, AlertCircle } from 'lucide-react';
import { DocumentationStatus } from '../types';

interface DocumentationStatusBadgeProps {
  status: DocumentationStatus | 'missing' | 'healthy' | 'needs_update';
}

export function DocumentationStatusBadge({ status }: DocumentationStatusBadgeProps) {
  const normalizedStatus = status === 'missing' ? 'missing_docs' : status;

  switch (normalizedStatus) {
    case 'healthy':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Healthy</span>
        </span>
      );
    case 'needs_update':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Needs Update</span>
        </span>
      );
    case 'missing_docs':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-500 border border-rose-500/20">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Missing Docs</span>
        </span>
      );
  }
}
export default DocumentationStatusBadge;
