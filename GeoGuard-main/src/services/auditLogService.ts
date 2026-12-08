import { DecisionLogEntry, UserRole, PriorityLevel } from '../types/geoguard';
import { INITIAL_DECISION_LOG } from '../data/demoData';

let auditLogs: DecisionLogEntry[] = [...INITIAL_DECISION_LOG];

export function getDecisionLogs(): DecisionLogEntry[] {
  return [...auditLogs];
}

export function logDecision(entry: {
  actor_role: UserRole;
  actor_name: string;
  habitation_id: string;
  habitation_name: string;
  district: string;
  action: 'Approved' | 'Modified' | 'Rejected';
  destination_site_id?: string;
  destination_site_name?: string;
  reason: string;
  priority: PriorityLevel;
}): DecisionLogEntry {
  const newEntry: DecisionLogEntry = {
    id: `DEC-${new Date().getFullYear()}-${(auditLogs.length + 1).toString().padStart(3, '0')}`,
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
    ...entry
  };
  auditLogs.unshift(newEntry);
  return newEntry;
}
