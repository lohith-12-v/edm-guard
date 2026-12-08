import { UserRole, User } from '../types/auth';

export interface PermissionSet {
  canApproveRelocation: boolean;
  canEditFieldTruth: boolean;
  canManageGISLayers: boolean;
  canAccessNationalAnalytics: boolean;
  canGenerateReports: boolean;
  canManageResources: boolean;
  canAuditLogs: boolean;
  canAccessDisasterManagement: boolean;
}

export function getRolePermissions(role: UserRole): PermissionSet {
  switch (role) {
    case 'national_admin':
      return {
        canApproveRelocation: true,
        canEditFieldTruth: false,
        canManageGISLayers: true,
        canAccessNationalAnalytics: true,
        canGenerateReports: true,
        canManageResources: true,
        canAuditLogs: true,
        canAccessDisasterManagement: true,
      };
    case 'state_sdma':
      return {
        canApproveRelocation: true,
        canEditFieldTruth: false,
        canManageGISLayers: true,
        canAccessNationalAnalytics: true,
        canGenerateReports: true,
        canManageResources: true,
        canAuditLogs: true,
        canAccessDisasterManagement: true,
      };
    case 'district_collector':
      return {
        canApproveRelocation: true,
        canEditFieldTruth: true,
        canManageGISLayers: true,
        canAccessNationalAnalytics: false,
        canGenerateReports: true,
        canManageResources: true,
        canAuditLogs: true,
        canAccessDisasterManagement: true,
      };
    case 'subdivisional_officer':
      return {
        canApproveRelocation: false,
        canEditFieldTruth: true,
        canManageGISLayers: false,
        canAccessNationalAnalytics: false,
        canGenerateReports: true,
        canManageResources: true,
        canAuditLogs: false,
        canAccessDisasterManagement: true,
      };
    case 'field_officer':
      return {
        canApproveRelocation: false,
        canEditFieldTruth: true,
        canManageGISLayers: false,
        canAccessNationalAnalytics: false,
        canGenerateReports: false,
        canManageResources: false,
        canAuditLogs: false,
        canAccessDisasterManagement: true,
      };
    case 'gis_analyst':
      return {
        canApproveRelocation: false,
        canEditFieldTruth: true,
        canManageGISLayers: true,
        canAccessNationalAnalytics: false,
        canGenerateReports: true,
        canManageResources: false,
        canAuditLogs: false,
        canAccessDisasterManagement: true,
      };
    case 'disaster_response_officer':
      return {
        canApproveRelocation: false,
        canEditFieldTruth: true,
        canManageGISLayers: false,
        canAccessNationalAnalytics: false,
        canGenerateReports: true,
        canManageResources: true,
        canAuditLogs: false,
        canAccessDisasterManagement: true,
      };
    case 'infrastructure_officer':
      return {
        canApproveRelocation: false,
        canEditFieldTruth: true,
        canManageGISLayers: false,
        canAccessNationalAnalytics: false,
        canGenerateReports: true,
        canManageResources: true,
        canAuditLogs: false,
        canAccessDisasterManagement: true,
      };
    case 'relief_officer':
      return {
        canApproveRelocation: false,
        canEditFieldTruth: false,
        canManageGISLayers: false,
        canAccessNationalAnalytics: false,
        canGenerateReports: true,
        canManageResources: true,
        canAuditLogs: false,
        canAccessDisasterManagement: true,
      };
    case 'monitoring_officer':
      return {
        canApproveRelocation: false,
        canEditFieldTruth: false,
        canManageGISLayers: false,
        canAccessNationalAnalytics: true,
        canGenerateReports: true,
        canManageResources: false,
        canAuditLogs: true,
        canAccessDisasterManagement: true,
      };
    default:
      return {
        canApproveRelocation: false,
        canEditFieldTruth: false,
        canManageGISLayers: false,
        canAccessNationalAnalytics: false,
        canGenerateReports: false,
        canManageResources: false,
        canAuditLogs: false,
        canAccessDisasterManagement: false,
      };
  }
}

export function filterByJurisdiction<T extends { state?: string; district?: string }>(
  user: User,
  items: T[]
): T[] {
  if (user.role === 'national_admin') return items;
  if (user.role === 'state_sdma') return items.filter((i) => i.state === user.state);
  if (user.district) {
    return items.filter((i) => i.district === user.district || i.state === user.state);
  }
  return items;
}
