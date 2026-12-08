import { BaseHazardEvent, Alert, RiskLevel } from '../types/geoguard';

export function createAlertFromHazardEvent(event: BaseHazardEvent): Alert {
  let severity: RiskLevel = 'Low';
  if (event.severity_score >= 85) severity = 'Critical';
  else if (event.severity_score >= 70) severity = 'High';
  else if (event.severity_score >= 50) severity = 'Medium';

  return {
    id: `ALT-${event.id}-${Date.now().toString().slice(-4)}`,
    severity,
    type: 'Hazard Spike',
    title: `${event.hazard_type.toUpperCase()} Spike: ${event.title}`,
    message: `Detected in ${event.region.district}, ${event.region.state}. GeoGuard Severity Index: ${event.severity_score}/100. Provenance: ${event.data_provenance}.`,
    habitation_id: event.affected_habitation_ids[0],
    created_at: new Date().toISOString().replace('T', ' ').slice(0, 19),
    resolved: false,
  };
}

export function generateHazardAlerts(events: BaseHazardEvent[]): Alert[] {
  return events
    .filter((e) => e.severity_score >= 70 && e.status === 'active')
    .map(createAlertFromHazardEvent);
}
