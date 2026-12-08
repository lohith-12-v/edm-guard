import { Habitation, RelocationSite, SiteMatchResult, MultiHabitationPlan, ResourceItem } from '../types/geoguard';
import { evaluateCarryingCapacity } from './capacityEngine';

// Calculate Haversine distance in km between two lat/lng pairs
export function calculateDistanceKm(coords1: [number, number], coords2: [number, number]): number {
  const [lon1, lat1] = coords1;
  const [lon2, lat2] = coords2;
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function evaluateSiteMatch(habitation: Habitation, site: RelocationSite): SiteMatchResult {
  const dist = calculateDistanceKm(habitation.coordinates, site.coordinates);
  const capResult = evaluateCarryingCapacity(site, habitation.population);
  
  // 1. Safety Score (Max 35): distance from hazard zone
  const safety_score = Math.min(35, Math.round((site.dist_from_hazard_km / 25) * 35));
  
  // 2. Capacity Available Score (Max 25)
  const spareCap = Math.max(0, site.max_safe_capacity - (site.existing_population + habitation.population));
  const capacity_avail_score = capResult.is_exceeded ? 5 : Math.min(25, Math.round((spareCap / 5000) * 25));
  
  // 3. Infrastructure Readiness Score (Max 20)
  const infraDeficits = capResult.bottlenecks.length;
  const infra_readiness_score = Math.max(2, 20 - infraDeficits * 5);
  
  // 4. Accessibility Score (Max 10)
  let accessibility_score = 6;
  if (site.accessibility_rating === 'Excellent') accessibility_score = 10;
  else if (site.accessibility_rating === 'Good') accessibility_score = 8;
  else if (site.accessibility_rating === 'Moderate') accessibility_score = 5;
  else accessibility_score = 3;
  
  // 5. Proximity Score (Max 10): prefer shorter relocation distance
  const proximity_score = Math.max(1, Math.min(10, Math.round(10 - dist / 5)));
  
  const totalScore = Math.min(100, Math.max(10, safety_score + capacity_avail_score + infra_readiness_score + accessibility_score + proximity_score));

  const checklist = {
    safe_zone: site.dist_from_hazard_km > 10,
    capacity_available: !capResult.is_exceeded,
    road_access: site.accessibility_rating === 'Excellent' || site.accessibility_rating === 'Good',
    healthcare_ready: capResult.per_capita_analysis.healthcare.status === 'Sufficient',
    water_sufficient: capResult.per_capita_analysis.water.status === 'Sufficient',
    power_sufficient: capResult.per_capita_analysis.power.status === 'Sufficient',
  };

  const tradeoffs: string[] = [];
  if (dist > 20) tradeoffs.push(`Relocation distance (${dist} km) is relatively high for community transit.`);
  if (capResult.is_exceeded) tradeoffs.push(`Exceeds site capacity limits — requires infra expansion or split allocation.`);
  if (site.accessibility_rating === 'Moderate') tradeoffs.push(`Sub-optimal road connectivity during heavy rainfall events.`);
  if (tradeoffs.length === 0) tradeoffs.push(`Optimal safe match with minimal infrastructure friction.`);

  return {
    site,
    match_score: totalScore,
    breakdown: {
      safety_score,
      capacity_avail_score,
      infra_readiness_score,
      accessibility_score,
      proximity_score,
    },
    checklist,
    tradeoffs,
    distance_km: dist
  };
}

export function estimateResourceRequirements(totalPopulation: number): ResourceItem[] {
  const households = Math.ceil(totalPopulation / 4.5);
  
  return [
    {
      category: 'Housing & Shelter',
      item: 'All-Weather Prefabricated Housing Units',
      quantity: households,
      unit: 'Units',
      est_cost_inr_lakhs: Math.round(households * 1.8),
      urgency: 'Immediate',
    },
    {
      category: 'Water & Sanitation',
      item: 'Clean Drinking Water Tankers & Filtration Units (135L/cap/day)',
      quantity: Math.ceil(totalPopulation / 500),
      unit: 'Systems',
      est_cost_inr_lakhs: Math.round(totalPopulation * 0.02),
      urgency: 'Immediate',
    },
    {
      category: 'Medical & Health',
      item: 'Mobile Emergency Medical Clinic & Diagnostic Kits',
      quantity: Math.ceil(totalPopulation / 1500),
      unit: 'Units',
      est_cost_inr_lakhs: 45,
      urgency: 'Immediate',
    },
    {
      category: 'Food & Essentials',
      item: 'Standard Ration & Nutrition Kits (30-day supply)',
      quantity: households,
      unit: 'Kits',
      est_cost_inr_lakhs: Math.round(households * 0.08),
      urgency: 'Immediate',
    },
    {
      category: 'Power & Infra',
      item: 'Solar-Diesel Hybrid Power Generators & Microgrid',
      quantity: Math.ceil(totalPopulation / 1000),
      unit: 'Gensets',
      est_cost_inr_lakhs: 60,
      urgency: 'Short-Term',
    },
    {
      category: 'Transport & Logistics',
      item: 'Emergency Evacuation & Relocation Buses',
      quantity: Math.ceil(totalPopulation / 40),
      unit: 'Buses',
      est_cost_inr_lakhs: Math.round(totalPopulation * 0.015),
      urgency: 'Immediate',
    }
  ];
}

export function createMultiHabitationPlan(
  habitations: Habitation[],
  destinationSite: RelocationSite
): MultiHabitationPlan {
  const totalPop = habitations.reduce((acc, h) => acc + h.population, 0);
  const capResult = evaluateCarryingCapacity(destinationSite, totalPop);
  const resources = estimateResourceRequirements(totalPop);
  const totalBudget = resources.reduce((acc, r) => acc + r.est_cost_inr_lakhs, 0);
  
  // Average match score across habitations
  const scores = habitations.map(h => evaluateSiteMatch(h, destinationSite).match_score);
  const avgMatch = Math.round(scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length));

  return {
    id: `PLAN-${Date.now().toString().slice(-4)}`,
    plan_name: `Relocation Plan for ${habitations.map(h => h.name).join(', ')}`,
    district: destinationSite.district,
    habitations,
    destination_site: destinationSite,
    total_population: totalPop,
    overall_match_score: avgMatch,
    capacity_result: capResult,
    resources,
    total_est_budget_lakhs: totalBudget,
    created_at: new Date().toLocaleString(),
    status: 'Draft',
  };
}
