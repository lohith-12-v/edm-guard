import React, { useState } from 'react';
import { BaseHazardEvent } from '../../../types/geoguard';
import { HazardSeverityBadge } from './HazardSeverityBadge';
import { Calendar, Clock, MapPin } from 'lucide-react';

interface HazardTimelineProps {
  events: BaseHazardEvent[];
  onSelectEvent?: (event: BaseHazardEvent) => void;
  selectedEventId?: string;
}

export const HazardTimeline: React.FC<HazardTimelineProps> = ({
  events,
  onSelectEvent,
  selectedEventId,
}) => {
  const [timeWindow, setTimeWindow] = useState<'24h' | '7d' | '30d'>('7d');

  // Sort events chronologically (newest first)
  const sortedEvents = [...events].sort(
    (a, b) => new Date(b.detected_at).getTime() - new Date(a.detected_at).getTime()
  );

  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
        <div className="flex items-center space-x-2">
          <Clock className="w-4 h-4 text-brand-600" />
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Hazard Event Sequence Timeline</h3>
        </div>

        <div className="flex items-center space-x-1 text-xs">
          <Calendar className="w-3.5 h-3.5 text-slate-400 mr-1" />
          {(['24h', '7d', '30d'] as const).map((w) => (
            <button
              key={w}
              onClick={() => setTimeWindow(w)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                timeWindow === w
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {w === '24h' ? 'Last 24 Hours' : w === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex space-x-3 overflow-x-auto pb-2 pt-1 scrollbar-thin">
        {sortedEvents.map((evt) => {
          const isSelected = selectedEventId === evt.id;
          return (
            <div
              key={evt.id}
              onClick={() => onSelectEvent?.(evt)}
              className={`shrink-0 w-64 p-3 rounded-xl border transition cursor-pointer flex flex-col justify-between space-y-2 ${
                isSelected
                  ? 'bg-brand-50/80 border-brand-500 shadow-md ring-2 ring-brand-400/20'
                  : 'bg-white hover:bg-slate-50 border-slate-200 shadow-sm'
              }`}
            >
              <div className="space-y-1">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                    {evt.hazard_type.replace('_', ' ')}
                  </span>
                  <HazardSeverityBadge score={evt.severity_score} label={evt.severity_label} showIcon={false} />
                </div>
                <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-tight">{evt.title}</h4>
              </div>

              <div className="space-y-1 text-[11px] text-slate-500 border-t border-slate-100 pt-2">
                <div className="flex items-center space-x-1">
                  <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate">{evt.region.district}, {evt.region.state}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                  <span>{evt.detected_at}</span>
                  <span className="font-semibold text-slate-600">{evt.status}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
