import React from 'react';
import { ProvenanceTag } from '../../types/geoguard';
import { Database, AlertCircle, CheckCircle2 } from 'lucide-react';

interface ProvenanceBadgeProps {
  tag: ProvenanceTag;
  className?: string;
  showIcon?: boolean;
}

export const ProvenanceBadge: React.FC<ProvenanceBadgeProps> = ({ tag, className = '', showIcon = true }) => {
  let style = 'bg-amber-100 text-amber-800 border-amber-300';
  let icon = <AlertCircle className="w-3 h-3 mr-1 text-amber-600" />;

  if (tag === 'Verified Data') {
    style = 'bg-emerald-100 text-emerald-800 border-emerald-300';
    icon = <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />;
  } else if (tag === 'Derived / Estimated') {
    style = 'bg-sky-100 text-sky-800 border-sky-300';
    icon = <Database className="w-3 h-3 mr-1 text-sky-600" />;
  }

  return (
    <span
      title="Data Provenance Badge — GeoGuard clear boundary declaration"
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${style} ${className}`}
    >
      {showIcon && icon}
      {tag}
    </span>
  );
};
