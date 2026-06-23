// DB-backed hooks for the governance / CRM / workflow datasets that previously
// lived as static arrays in club-data.ts. Types still come from club-data.ts.
import { useTable } from "./db";
import type {
  Meeting, Decision, ActionItem, StakeholderOrganization, StakeholderContact,
  WorkflowTemplate, WorkflowInstance, InternalRequest, Risk, QualityRule,
  QualityIssue, CustomField, Snapshot, CommunicationLog, PartnerClub, EntityGroup,
} from "./club-data";

export const useMeetings = () => useTable<Meeting>("meetings").data;
export const useDecisions = () => useTable<Decision>("decisions").data;
export const useActionItems = () => useTable<ActionItem>("action_items").data;
export const useStakeholderOrganizations = () => useTable<StakeholderOrganization>("stakeholder_organizations").data;
export const useStakeholderContacts = () => useTable<StakeholderContact>("stakeholder_contacts").data;
export const useWorkflowTemplates = () => useTable<WorkflowTemplate>("workflow_templates").data;
export const useWorkflowInstances = () => useTable<WorkflowInstance>("workflow_instances").data;
export const useInternalRequests = () => useTable<InternalRequest>("internal_requests").data;
export const useRisks = () => useTable<Risk>("risks").data;
export const useQualityRules = () => useTable<QualityRule>("quality_rules").data;
export const useQualityIssues = () => useTable<QualityIssue>("quality_issues").data;
export const useCustomFields = () => useTable<CustomField>("custom_fields").data;
export const useSnapshots = () => useTable<Snapshot>("executive_snapshots").data;
export const useCommunicationLogs = () => useTable<CommunicationLog>("communication_logs").data;
export const usePartnerClubs = () => useTable<PartnerClub>("partner_clubs").data;
export const useEntityCatalog = () => useTable<EntityGroup>("entity_catalog").data;
