import { Habitation, RelocationSite, SimulationParams } from '../types/geoguard';
import { calculateVulnerabilityBreakdown, computeVulnerabilityScore, deriveClassificationAndPriority, generateAIRationale } from './vulnerabilityEngine';

export interface SimulationResult {
  params: SimulationParams;
  simulatedHabitations: Habitation[];
  simulatedSites: RelocationSite[];
  summary: {
    urgent_count_delta: number;
    avg_risk_delta: number;
    newly_vulnerable_habitations: string[];
    severely_strained_sites: string[];
    affected_population_delta: number;
  };
}

export function runWhatIfSimulation(
  baseHabitations: Habitation[],
  baseSites: RelocationSite[],
  params: SimulationParams
): SimulationResult {
  const simulatedHabitations: Habitation[] = baseHabitations.map(h => {
    // Clone
    const sim = JSON.parse(JSON.stringify(h)) as Habitation;
    
    // 1. Calculate flood spike from rainfall and river level
    const floodSpike = Math.round(params.rainfall_increase_mm * 0.15 + params.river_level_increase_m * 8.0);
    const landslideSpike = Math.round(params.rainfall_increase_mm * 0.20 + (params.road_blockage_active ? 10 : 0));
    
    sim.hazard_scores.flood = Math.min(100, sim.hazard_scores.flood + floodSpike);
    sim.hazard_scores.landslide = Math.min(100, sim.hazard_scores.landslide + landslideSpike);
    sim.hazard_scores.composite = Math.min(100, Math.round(Math.max(sim.hazard_scores.flood, sim.hazard_scores.landslide) * 0.7 + (sim.hazard_scores.seismic + sim.hazard_scores.cyclone) * 0.15));
    
    // 2. Adjust population surge
    if (params.population_surge_pct > 0) {
      sim.population = Math.round(sim.population * (1 + params.population_surge_pct / 100));
      sim.households = Math.round(sim.households * (1 + params.population_surge_pct / 100));
    }
    
    // 3. Infrastructure failure effects
    if (params.road_blockage_active) {
      sim.infra_flags.all_weather_road = false;
    }
    if (params.power_grid_failure) {
      sim.infra_flags.power_grid = false;
    }
    
    // 4. Recompute vulnerability score & breakdown
    sim.vulnerability_breakdown = calculateVulnerabilityBreakdown(sim);
    sim.vulnerability_score = computeVulnerabilityScore(sim.vulnerability_breakdown);
    
    const { classification, priority } = deriveClassificationAndPriority(sim.vulnerability_score, sim.population, 0);
    sim.classification = classification;
    sim.priority = priority;
    sim.ai_rationale = generateAIRationale(sim, sim.vulnerability_score);
    
    return sim;
  });

  const simulatedSites: RelocationSite[] = baseSites.map(s => {
    const sim = JSON.parse(JSON.stringify(s)) as RelocationSite;
    if (params.power_grid_failure) {
      sim.infra_capacity.power_kw = Math.round(sim.infra_capacity.power_kw * 0.4);
    }
    if (params.road_blockage_active && sim.accessibility_rating === 'Moderate') {
      sim.accessibility_rating = 'Poor';
    }
    return sim;
  });

  // Calculate Deltas
  const baseUrgentCount = baseHabitations.filter(h => h.classification === 'Urgent Relocation').length;
  const simUrgentCount = simulatedHabitations.filter(h => h.classification === 'Urgent Relocation').length;
  
  const baseAvgRisk = Math.round(baseHabitations.reduce((acc, h) => acc + h.vulnerability_score, 0) / baseHabitations.length);
  const simAvgRisk = Math.round(simulatedHabitations.reduce((acc, h) => acc + h.vulnerability_score, 0) / simulatedHabitations.length);

  const newly_vulnerable_habitations = simulatedHabitations
    .filter((sh, i) => sh.classification === 'Urgent Relocation' && baseHabitations[i].classification !== 'Urgent Relocation')
    .map(sh => sh.name);

  const baseAffectedPop = baseHabitations.reduce((acc, h) => acc + (h.classification === 'Urgent Relocation' ? h.population : 0), 0);
  const simAffectedPop = simulatedHabitations.reduce((acc, h) => acc + (h.classification === 'Urgent Relocation' ? h.population : 0), 0);

  return {
    params,
    simulatedHabitations,
    simulatedSites,
    summary: {
      urgent_count_delta: simUrgentCount - baseUrgentCount,
      avg_risk_delta: simAvgRisk - baseAvgRisk,
      newly_vulnerable_habitations,
      severely_strained_sites: simulatedSites.filter(s => s.status === 'Needs Infra Upgrades' || s.status === 'Capacity Full').map(s => s.name),
      affected_population_delta: simAffectedPop - baseAffectedPop,
    }
  };
}
