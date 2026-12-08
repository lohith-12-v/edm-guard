import { Habitation, RelocationSite } from '../types/geoguard';

export interface CopilotGISAction {
  type: 'FILTER_RIVER' | 'FILTER_URGENT' | 'FOCUS_HABITATION' | 'SHOW_CAPACITY' | 'RESET';
  habitationId?: string;
  siteId?: string;
}

export interface CopilotResponse {
  message: string;
  structured_data?: {
    type: 'habitation_table' | 'site_table' | 'stat_summary' | 'rationale_card';
    title: string;
    items: any[];
  };
  gis_action?: CopilotGISAction;
  data_citation: string;
}

export function processCopilotQuery(
  query: string,
  habitations: Habitation[],
  sites: RelocationSite[]
): CopilotResponse {
  const q = query.toLowerCase();

  // Query 1: Flood risk / River proximity
  if (q.includes('flood') || q.includes('river') || q.includes('5km') || q.includes('near river')) {
    const matched = habitations.filter(h => h.dist_to_river_km <= 1.0 || h.hazard_scores.flood >= 75);
    return {
      message: `Found ${matched.length} habitations exposed to high flood hazard and close river proximity (within 1km). Map view filtered to highlight these zones.`,
      structured_data: {
        type: 'habitation_table',
        title: 'High Flood Risk & River Proximity Habitations',
        items: matched.map(h => ({
          name: h.name,
          district: h.district,
          flood_risk: `${h.hazard_scores.flood}/100`,
          dist_to_river: `${h.dist_to_river_km} km`,
          population: h.population.toLocaleString(),
          priority: h.priority
        }))
      },
      gis_action: { type: 'FILTER_RIVER' },
      data_citation: 'GeoGuard Composite Vulnerability Engine v1.0 & CWC River Basin Proximity GIS Layer'
    };
  }

  // Query 2: Urgent relocation / Red zone villages
  if (q.includes('urgent') || q.includes('red zone') || q.includes('critical') || q.includes('must move')) {
    const matched = habitations.filter(h => h.classification === 'Urgent Relocation');
    return {
      message: `Identified ${matched.length} habitations classified under Urgent Relocation (Priority P1). These habitations exceed safety thresholds and require immediate human sign-off.`,
      structured_data: {
        type: 'habitation_table',
        title: 'P1 Urgent Relocation Habitations',
        items: matched.map(h => ({
          name: h.name,
          district: h.district,
          vulnerability_score: `${h.vulnerability_score}/100`,
          population: h.population.toLocaleString(),
          terrain: h.terrain,
          status: h.relocation_status
        }))
      },
      gis_action: { type: 'FILTER_URGENT' },
      data_citation: 'GeoGuard Vulnerability Index (Score ≥ 85) & ISRO Bhuvan Hazard Susceptibility'
    };
  }

  // Query 3: Why Village X is critical (Chooralmala / Mundakkai / Majuli)
  if (q.includes('why') || q.includes('chooralmala') || q.includes('mundakkai') || q.includes('majuli')) {
    const targetName = q.includes('chooralmala') ? 'Chooralmala' : q.includes('mundakkai') ? 'Mundakkai' : 'Majuli Char Village 4';
    const target = habitations.find(h => h.name.toLowerCase().includes(targetName.toLowerCase())) || habitations[0];
    
    return {
      message: `Analytical Breakdown for ${target.name} (${target.district}):`,
      structured_data: {
        type: 'rationale_card',
        title: `${target.name} — Vulnerability Score ${target.vulnerability_score}/100 (${target.priority} ${target.classification})`,
        items: [
          { label: 'Hazard Exposure', value: `${target.hazard_scores.composite}/100 (Flood: ${target.hazard_scores.flood}, Landslide: ${target.hazard_scores.landslide})` },
          { label: 'Population at Risk', value: `${target.population} residents (${target.households} households)` },
          { label: 'Terrain Geometry', value: `${target.terrain} at ${target.elevation_m}m elevation` },
          { label: 'Road Accessibility', value: target.infra_flags.all_weather_road ? 'Paved access present' : 'IMPAIRED: No all-weather road remaining' },
          { label: 'AI Rationale', value: target.ai_rationale }
        ]
      },
      gis_action: { type: 'FOCUS_HABITATION', habitationId: target.id },
      data_citation: 'GeoGuard Multi-Criteria Vulnerability Matrix (P1 Classification Rationale)'
    };
  }

  // Query 4: Spare capacity / Available sites
  if (q.includes('capacity') || q.includes('spare') || q.includes('sites') || q.includes('30%')) {
    const matched = sites.filter(s => {
      const spare = s.max_safe_capacity - s.existing_population;
      return (spare / s.max_safe_capacity) >= 0.3;
    });

    return {
      message: `Found ${matched.length} candidate relocation sites with >30% spare capacity ready to absorb displaced habitations.`,
      structured_data: {
        type: 'site_table',
        title: 'Candidate Sites with >30% Spare Capacity',
        items: matched.map(s => ({
          name: s.name,
          district: s.district,
          max_capacity: s.max_safe_capacity.toLocaleString(),
          existing_pop: s.existing_population.toLocaleString(),
          spare_capacity: (s.max_safe_capacity - s.existing_population).toLocaleString(),
          accessibility: s.accessibility_rating,
          status: s.status
        }))
      },
      gis_action: { type: 'SHOW_CAPACITY' },
      data_citation: 'GeoGuard Carrying Capacity Engine & OpenStreetMap Infrastructure Network'
    };
  }

  // Fallback response
  return {
    message: `GeoGuard AI Assistant grounded on ${habitations.length} habitations and ${sites.length} relocation sites across Assam and Kerala. You can query vulnerability scores, carrying capacity, site recommendations, or trigger GIS filters.`,
    structured_data: {
      type: 'stat_summary',
      title: 'Current Decision System State',
      items: [
        { label: 'Total Monitored Habitations', value: habitations.length },
        { label: 'Urgent Red Zones (P1)', value: habitations.filter(h => h.priority === 'P1').length },
        { label: 'Ready Relocation Sites', value: sites.filter(s => s.status === 'Ready').length },
        { label: 'Active Data Provenance', value: 'Simulated / Demo Data (SIH26191 Seed)' }
      ]
    },
    data_citation: 'GeoGuard System Core Registry'
  };
}
