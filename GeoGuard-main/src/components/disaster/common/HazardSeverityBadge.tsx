import React from 'react';
import { AlertTriangle, ShieldAlert, AlertCircle, CheckCircle } from 'lucide-react';

interface HazardSeverityBadgeProps {
  score: number; // 0 - 100
  label?: string;
  className?: string;
  showIcon?: boolean;
}

export const HazardSeverityBadge: React.FC<HazardSeverityBadgeProps> = ({
  score,
  label,
  className = '',
  showIcon = true,
}) => {
  let badgeStyle = 'bg-slate-100 text-slate-800 border-slate-300';
  let icon = <CheckCircle className="w-3 h-3 mr-1 text-slate-600 shrink-0" />;
  let defaultLabel = 'Low';

  if (score >= 85) {
    badgeStyle = 'bg-rose-100 text-rose-800 border-rose-300';
    icon = <ShieldAlert className="w-3 h-3 mr-1 text-rose-600 shrink-0 animate-pulse" />;
    defaultLabel = 'Critical';
  } else if (score >= 70) {
    badgeStyle = 'bg-amber-100 text-amber-800 border-amber-300';
    icon = <AlertTriangle className="w-3 h-3 mr-1 text-amber-600 shrink-0" />;
    defaultLabel = 'Severe';
  } else if (score >= 50) {
    badgeStyle = 'bg-sky-100 text-sky-800 border-sky-300';
    icon = <AlertCircle className="w-3 h-3 mr-1 text-sky-600 shrink-0" />;
    defaultLabel = 'Moderate';
  }

  const textLabel = label || defaultLabel;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeStyle} ${className}`}
      title={`GeoGuard Severity Index: ${score}/100`}
    >
      {showIcon && icon}
      <span>{textLabel} ({score}/100)</span>
    </span>
  );
};
