import { User, DemoAccount } from '../types/auth';

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    user: {
      id: 'usr-01',
      name: 'Dr. M. N. Kumar, IAS',
      officialId: 'MHA-NDMA-001',
      email: 'national.admin@ndma.gov.in',
      role: 'national_admin',
      roleTitle: 'National Administrator (NDMA Level)',
      portalTitle: 'National Situation Overview',
      jurisdiction: 'All India (National Oversight)',
      state: 'All States',
    },
    passwordHint: 'demo123',
    description: 'NDMA Situation Room — Cross-state vulnerability overview, national relocation capacity, and macro resource strategy.',
  },
  {
    user: {
      id: 'usr-02',
      name: 'Smt. K. Ratna Prabha, IAS',
      officialId: 'AP-SDMA-010',
      email: 'state.sdma@ap.gov.in',
      role: 'state_sdma',
      roleTitle: 'State SDMA Secretary',
      portalTitle: 'State Disaster Intelligence Portal',
      jurisdiction: 'Andhra Pradesh State',
      state: 'Andhra Pradesh',
    },
    passwordHint: 'demo123',
    description: 'State SDMA Command — District risk ranking across AP, state capacity totals, and inter-district planning.',
  },
  {
    user: {
      id: 'usr-03',
      name: 'Shri A. Mallikarjuna, IAS',
      officialId: 'AP-VZ-COLL-001',
      email: 'collector.vizag@ap.gov.in',
      role: 'district_collector',
      roleTitle: 'District Collector & Magistrate',
      portalTitle: 'District Command Center — Visakhapatnam',
      jurisdiction: 'Visakhapatnam District (Flagship Region)',
      state: 'Andhra Pradesh',
      district: 'Visakhapatnam',
    },
    passwordHint: 'demo123',
    description: 'Flagship Seat — Full authority sign-off, carrying capacity review, P1 village relocation approvals, and resource allocation.',
  },
  {
    user: {
      id: 'usr-04',
      name: 'Sri V. S. Ramadevi, APCS',
      officialId: 'AP-VZ-RDO-04',
      email: 'rdo.vizag@ap.gov.in',
      role: 'subdivisional_officer',
      roleTitle: 'Sub-Divisional Revenue Officer (RDO)',
      portalTitle: 'Sub-Divisional Relocation & Land Portal',
      jurisdiction: 'Visakhapatnam Urban & Coastal Subdivision',
      state: 'Andhra Pradesh',
      district: 'Visakhapatnam',
    },
    passwordHint: 'demo123',
    description: 'Subdivision oversight — Land acquisition readiness, local case tracking, and revenue field coordination.',
  },
  {
    user: {
      id: 'usr-05',
      name: 'Inspector P. Suresh Kumar',
      officialId: 'AP-VZ-FIELD-08',
      email: 'field.officer@ap.gov.in',
      role: 'field_officer',
      roleTitle: 'Field Operations Officer',
      portalTitle: 'Field Operations & Ground Verification',
      jurisdiction: 'Bheemunipatnam & Coastal Red Zones',
      state: 'Andhra Pradesh',
      district: 'Visakhapatnam',
    },
    passwordHint: 'demo123',
    description: 'Ground truth verification — Submit field notes, photo evidence uploads, and report population movement status.',
  },
  {
    user: {
      id: 'usr-06',
      name: 'Dr. Anita Roy, GIS Specialist',
      officialId: 'NRSC-GIS-88',
      email: 'gis.analyst@sdma.ap.gov.in',
      role: 'gis_analyst',
      roleTitle: 'Geospatial / GIS Analyst',
      portalTitle: 'Geospatial Intelligence Console',
      jurisdiction: 'All Disaster Zones (Layer Management)',
      state: 'Andhra Pradesh',
    },
    passwordHint: 'demo123',
    description: 'GIS Console — Spatial layer management, DEM slope analysis, Sentinel SAR radar flood footprints, and layer styling.',
  },
  {
    user: {
      id: 'usr-07',
      name: 'Cmdt. R. K. Sharma',
      officialId: 'NDRF-10BN-01',
      email: 'emergency.ops@ndrf.gov.in',
      role: 'disaster_response_officer',
      roleTitle: 'Emergency Operations Officer (NDRF)',
      portalTitle: 'Live Emergency Operations Center',
      jurisdiction: 'Emergency Alert & Evacuation Corridors',
      state: 'Andhra Pradesh',
    },
    passwordHint: 'demo123',
    description: 'Emergency Operations — Real-time evacuation tracking, shelter occupancy meters, and road accessibility status.',
  },
  {
    user: {
      id: 'usr-08',
      name: 'Er. B. Satyanarayana, SE',
      officialId: 'AP-PWD-INFRA-12',
      email: 'infra.officer@pwd.ap.gov.in',
      role: 'infrastructure_officer',
      roleTitle: 'Infrastructure & Planning Officer',
      portalTitle: 'Relocation Site Infrastructure Console',
      jurisdiction: 'Relocation Site Civil & Utility Networks',
      state: 'Andhra Pradesh',
      district: 'Visakhapatnam',
    },
    passwordHint: 'demo123',
    description: 'Infrastructure Audit — Water LPD, power grid capacity, school seats, hospital beds, and bottleneck expansions.',
  },
  {
    user: {
      id: 'usr-09',
      name: 'Smt. T. Lakshmi, Commissioner',
      officialId: 'AP-RELIEF-05',
      email: 'relief.officer@civilsupplies.ap.gov.in',
      role: 'relief_officer',
      roleTitle: 'Relief & Resource Allocation Officer',
      portalTitle: 'Relief & Resource Allocation Engine',
      jurisdiction: 'State & District Emergency Stockpiles',
      state: 'Andhra Pradesh',
    },
    passwordHint: 'demo123',
    description: 'Relief Planning — Ration kits, prefabricated shelters, emergency water tankers, and budget estimates.',
  },
  {
    user: {
      id: 'usr-10',
      name: 'Shri D. C. Verma, Director',
      officialId: 'MHA-AUDIT-09',
      email: 'compliance@mha.gov.in',
      role: 'monitoring_officer',
      roleTitle: 'Monitoring & Compliance Officer',
      portalTitle: 'Relocation Audit & Statutory Compliance',
      jurisdiction: 'Statutory Compliance & Audit Verification',
      state: 'All States',
    },
    passwordHint: 'demo123',
    description: 'Compliance Audit — Review pending approval aging, unalterable decision logs, and statutory resettlement norms.',
  },
];

const AUTH_STORAGE_KEY = 'geoguard_auth_user';

export function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return DEMO_ACCOUNTS[2].user; // Default District Collector
    return JSON.parse(raw);
  } catch (e) {
    return DEMO_ACCOUNTS[2].user;
  }
}

export function setStoredUser(user: User | null): void {
  if (!user) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } else {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  }
}
