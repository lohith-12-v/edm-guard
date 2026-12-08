export type UserRole =
  | 'national_admin'
  | 'state_sdma'
  | 'district_collector'
  | 'subdivisional_officer'
  | 'field_officer'
  | 'gis_analyst'
  | 'disaster_response_officer'
  | 'infrastructure_officer'
  | 'relief_officer'
  | 'monitoring_officer';

export interface User {
  id: string;
  name: string;
  officialId: string;
  email: string;
  role: UserRole;
  roleTitle: string;
  portalTitle: string;
  jurisdiction: string;
  state: string;
  district?: string;
  avatarUrl?: string;
}

export interface DemoAccount {
  user: User;
  passwordHint: string;
  description: string;
}
