import { UserRole } from './auth';
export type { UserRole };

export type ProvenanceTag = 'Verified Data' | 'Simulated / Demo Data' | 'Derived / Estimated';

export type ClassificationType = 'Urgent Relocation' | 'Planned Relocation' | 'Mitigation Required' | 'Monitor';

export type PriorityLevel = 'P1' | 'P2' | 'P3' | 'P4';

export type RiskLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export interface InfrastructureFlags {
  all_weather_road: boolean;
  hospital: boolean;
  school: boolean;
  cyclone_flood_shelter: boolean;
  piped_water: boolean;
  power_grid: boolean;
}

export interface HazardScores {
  flood: number;      // 0 - 100
  landslide: number;  // 0 - 100
  seismic: number;    // 0 - 100
  cyclone: number;    // 0 - 100
  composite: number;  // 0 - 100
}

export interface VulnerabilityBreakdown {
  hazard_exposure: number;       // max ~30
  historical_disasters: number;  // max ~15
  population_density: number;    // max ~15
  terrain_evacuation: number;    // max ~10
  infrastructure_gap: number;    // max ~15
  healthcare_access: number;     // max ~10
  road_accessibility: number;    // max ~5
}

export interface Habitation {
  id: string;
  name: string;
  district: string;
  state: string;
  coordinates: [number, number]; // [lng, lat]
  population: number;
  households: number;
  area_km2: number;
  terrain: 'Hilly / Landslide-prone' | 'Floodplain / Riverine' | 'Coastal' | 'Seismic Belt / Valley';
  elevation_m: number;
  dist_to_river_km: number;
  dist_to_fault_km: number;
  infra_flags: InfrastructureFlags;
  historical_incidents: number;
  last_incident_date: string;
  hazard_scores: HazardScores;
  vulnerability_score: number; // 0 - 100
  vulnerability_breakdown: VulnerabilityBreakdown;
  confidence: 'High' | 'Moderate' | 'Low';
  confidence_reasons: string[];
  classification: ClassificationType;
  priority: PriorityLevel;
  ai_rationale: string;
  relocation_status: 'Unassigned' | 'Plan Drafted' | 'Approved' | 'Relocating' | 'Completed';
  provenance: ProvenanceTag;
}

export interface InfrastructureCapacity {
  water_lpd: number;         // Litres per day
  power_kw: number;          // Kilowatts available
  hospital_beds: number;     // Beds available
  school_seats: number;      // Student capacity
  shelter_capacity: number;  // Emergency shelter capacity
}

export interface RelocationSite {
  id: string;
  name: string;
  district: string;
  state: string;
  coordinates: [number, number]; // [lng, lat]
  land_area_km2: number;
  usable_area_km2: number;
  existing_population: number;
  max_safe_capacity: number;
  infra_capacity: InfrastructureCapacity;
  dist_from_hazard_km: number;
  accessibility_rating: 'Excellent' | 'Good' | 'Moderate' | 'Poor';
  road_connection_type: 'National Highway' | 'State Highway' | 'District Paved Road' | 'Unpaved / Rural Road';
  status: 'Ready' | 'Needs Infra Upgrades' | 'Under Development' | 'Capacity Full';
  provenance: ProvenanceTag;
}

export interface MatchScoreBreakdown {
  safety_score: number;           // max 35
  capacity_avail_score: number;   // max 25
  infra_readiness_score: number;  // max 20
  accessibility_score: number;    // max 10
  proximity_score: number;        // max 10
}

export interface SiteMatchResult {
  site: RelocationSite;
  match_score: number; // 0 - 100%
  breakdown: MatchScoreBreakdown;
  checklist: {
    safe_zone: boolean;
    capacity_available: boolean;
    road_access: boolean;
    healthcare_ready: boolean;
    water_sufficient: boolean;
    power_sufficient: boolean;
  };
  tradeoffs: string[];
  distance_km: number;
}

export interface CarryingCapacityResult {
  site_id: string;
  site_name: string;
  existing_population: number;
  incoming_population: number;
  total_projected_population: number;
  max_safe_capacity: number;
  capacity_utilization_pct: number;
  is_exceeded: boolean;
  bottlenecks: string[];
  per_capita_analysis: {
    water: { required: number; available: number; status: 'Sufficient' | 'Deficit' };
    power: { required: number; available: number; status: 'Sufficient' | 'Deficit' };
    healthcare: { required_beds: number; available_beds: number; status: 'Sufficient' | 'Deficit' };
    schooling: { required_seats: number; available_seats: number; status: 'Sufficient' | 'Deficit' };
  };
  emergency_readiness: 'High' | 'Moderate' | 'Strained' | 'Critical Overload';
}

export interface ResourceItem {
  category: 'Housing & Shelter' | 'Water & Sanitation' | 'Medical & Health' | 'Food & Essentials' | 'Power & Infra' | 'Transport & Logistics';
  item: string;
  quantity: number;
  unit: string;
  est_cost_inr_lakhs: number;
  urgency: 'Immediate' | 'Short-Term' | 'Medium-Term';
}

export interface MultiHabitationPlan {
  id: string;
  plan_name: string;
  district: string;
  habitations: Habitation[];
  destination_site: RelocationSite;
  total_population: number;
  overall_match_score: number;
  capacity_result: CarryingCapacityResult;
  resources: ResourceItem[];
  total_est_budget_lakhs: number;
  created_at: string;
  status: 'Draft' | 'Approved' | 'In Progress' | 'Completed' | 'Rejected';
  approved_by?: string;
  approved_role?: UserRole;
  approved_at?: string;
  rejection_reason?: string;
}

export interface DecisionLogEntry {
  id: string;
  timestamp: string;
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
}

export interface Alert {
  id: string;
  severity: RiskLevel;
  type: 'Hazard Spike' | 'Capacity Breach' | 'Relocation Delay' | 'Infra Failure' | 'New Red Zone';
  title: string;
  message: string;
  habitation_id?: string;
  site_id?: string;
  created_at: string;
  resolved: boolean;
}

export interface DataSourceItem {
  id: string;
  name: string;
  provider: string;
  description: string;
  category: 'Satellite & GIS' | 'Weather & Hydro' | 'Geological' | 'Demographics' | 'Infrastructure';
  status: 'Pluggable — not connected in this prototype' | 'Active Seed';
  provenance_tag: ProvenanceTag;
  endpoint_type: string;
}

export interface SimulationParams {
  rainfall_increase_mm: number;
  river_level_increase_m: number;
  population_surge_pct: number;
  road_blockage_active: boolean;
  power_grid_failure: boolean;
}

export type HazardType = 'earthquake' | 'landslide' | 'flood' | 'heavy_rainfall' | 'cyclone';
export type HazardStatus = 'active' | 'monitoring' | 'past';

export interface EarthquakeSpecificData {
  magnitude: number;
  depth_km: number;
  epicenter: { lat: number; lng: number };
  location_description: string;
  intensity_mmi: number;
  tectonic_setting: string;
  is_aftershock_of?: string | null;
  felt_reports?: number;
}

export interface FloodSpecificData {
  river_or_basin: string;
  gauge_level_m: number;
  danger_level_m: number;
  warning_level_m: number;
  trend: 'rising' | 'falling' | 'steady';
  estimated_flood_extent_km2?: number | null;
  affected_infrastructure: string[];
}

export interface HeavyRainfallSpecificData {
  rainfall_mm_24h: number;
  rainfall_category: 'Light' | 'Moderate' | 'Heavy' | 'Very Heavy' | 'Extremely Heavy';
  accumulated_mm_current_spell: number;
  forecast_next_24h_mm: number;
}

export interface LandslideSpecificData {
  susceptibility_zone: 'Very High' | 'High' | 'Moderate' | 'Low';
  slope_angle_deg: number;
  soil_moisture_index?: number | null;
  rainfall_trigger_threshold_mm: number;
  current_rainfall_vs_threshold_pct: number;
  recent_event: boolean;
  affected_road_ids: string[];
}

export interface CycloneSpecificData {
  cyclone_name: string;
  category: 'Depression' | 'Deep Depression' | 'Cyclonic Storm' | 'Severe Cyclonic Storm' | 'Very Severe Cyclonic Storm' | 'Extremely Severe Cyclonic Storm' | 'Super Cyclonic Storm';
  current_position: { lat: number; lng: number };
  central_pressure_hpa: number;
  max_sustained_wind_kmh: number;
  movement_direction_speed: string;
  forecast_track: { lat: number; lng: number; time: string; category_at_point: string }[];
  ensemble_tracks?: { lat: number; lng: number }[][];
  estimated_landfall?: { location: string; eta: string } | null;
  storm_surge_risk_zone_km2?: number | null;
}

export interface BaseHazardEvent {
  id: string;
  hazard_type: HazardType;
  title: string;
  region: {
    state: string;
    district: string;
    mandal?: string;
    lat: number;
    lng: number;
  };
  severity_score: number; // 0 - 100 GeoGuard Severity Index
  severity_label: 'Critical' | 'Severe' | 'Moderate' | 'Low';
  status: HazardStatus;
  detected_at: string;
  data_provenance: ProvenanceTag;
  confidence: 'High' | 'Moderate' | 'Low';
  affected_habitation_ids: string[];
  source: string;
  type_specific_data:
    | EarthquakeSpecificData
    | FloodSpecificData
    | HeavyRainfallSpecificData
    | LandslideSpecificData
    | CycloneSpecificData;
}
