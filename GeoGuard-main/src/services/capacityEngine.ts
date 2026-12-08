import { RelocationSite, CarryingCapacityResult } from '../types/geoguard';

export interface PlanningAssumptions {
  water_lpd_per_person: number;      // Default ~135 LPD (CPHEEO standard)
  power_kw_per_person: number;       // Default ~0.5 kW/person
  hospital_beds_per_1k: number;      // Default ~5 beds / 1,000 population
  school_seats_per_100_children: number; // Default ~200 seats / 1,000 population
}

export const DEFAULT_PLANNING_ASSUMPTIONS: PlanningAssumptions = {
  water_lpd_per_person: 135,
  power_kw_per_person: 0.45,
  hospital_beds_per_1k: 5,
  school_seats_per_100_children: 200,
};

export function evaluateCarryingCapacity(
  site: RelocationSite,
  incomingPopulation: number,
  assumptions: PlanningAssumptions = DEFAULT_PLANNING_ASSUMPTIONS
): CarryingCapacityResult {
  const totalProjected = site.existing_population + incomingPopulation;
  const maxCap = site.max_safe_capacity;
  
  const capacity_utilization_pct = Math.round((totalProjected / Math.max(1, maxCap)) * 100);
  
  // Per-capita calculations for incoming + existing
  const reqWater = Math.round(totalProjected * assumptions.water_lpd_per_person);
  const availWater = site.infra_capacity.water_lpd;
  
  const reqPower = Math.round(totalProjected * assumptions.power_kw_per_person);
  const availPower = site.infra_capacity.power_kw;
  
  const reqBeds = Math.ceil((totalProjected / 1000) * assumptions.hospital_beds_per_1k);
  const availBeds = site.infra_capacity.hospital_beds;
  
  const reqSeats = Math.ceil((totalProjected / 1000) * assumptions.school_seats_per_100_children);
  const availSeats = site.infra_capacity.school_seats;
  
  const bottlenecks: string[] = [];
  
  if (totalProjected > maxCap) {
    bottlenecks.push(`Land area & safe physical density limit exceeded by ${totalProjected - maxCap} people`);
  }
  if (reqWater > availWater) {
    bottlenecks.push(`Piped water deficit of ${reqWater - availWater} LPD`);
  }
  if (reqPower > availPower) {
    bottlenecks.push(`Power grid capacity shortfall of ${reqPower - availPower} kW`);
  }
  if (reqBeds > availBeds) {
    bottlenecks.push(`Healthcare shortfall of ${reqBeds - availBeds} hospital beds`);
  }
  if (reqSeats > availSeats) {
    bottlenecks.push(`Schooling deficit of ${reqSeats - availSeats} classroom seats`);
  }

  const is_exceeded = bottlenecks.length > 0 || totalProjected > maxCap;

  let emergency_readiness: 'High' | 'Moderate' | 'Strained' | 'Critical Overload' = 'High';
  if (capacity_utilization_pct > 100 || bottlenecks.length >= 2) {
    emergency_readiness = 'Critical Overload';
  } else if (capacity_utilization_pct > 85 || bottlenecks.length === 1) {
    emergency_readiness = 'Strained';
  } else if (capacity_utilization_pct > 65) {
    emergency_readiness = 'Moderate';
  }

  return {
    site_id: site.id,
    site_name: site.name,
    existing_population: site.existing_population,
    incoming_population: incomingPopulation,
    total_projected_population: totalProjected,
    max_safe_capacity: maxCap,
    capacity_utilization_pct,
    is_exceeded,
    bottlenecks,
    per_capita_analysis: {
      water: { required: reqWater, available: availWater, status: reqWater <= availWater ? 'Sufficient' : 'Deficit' },
      power: { required: reqPower, available: availPower, status: reqPower <= availPower ? 'Sufficient' : 'Deficit' },
      healthcare: { required_beds: reqBeds, available_beds: availBeds, status: reqBeds <= availBeds ? 'Sufficient' : 'Deficit' },
      schooling: { required_seats: reqSeats, available_seats: availSeats, status: reqSeats <= availSeats ? 'Sufficient' : 'Deficit' },
    },
    emergency_readiness
  };
}
