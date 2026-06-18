// Club Data Core extension — types and realistic demo data.
// Kept separate from src/lib/demo-data.ts so the original module stays intact.
// All data is in-memory and resets on refresh; designed for future persistence.

const d = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

// ---------- Shared / governance ----------
export type Confidentiality =
  | "public" | "internal" | "confidential" | "highly_confidential"
  | "medical_restricted" | "minor_restricted" | "financial_restricted"
  | "legal_restricted" | "board_restricted";

export type Verification = "unverified" | "verified" | "needs_review" | "disputed" | "archived";

export type SourceType =
  | "manual_entry" | "import" | "external_integration" | "document_extraction"
  | "meeting_transcript" | "user_submission" | "federation_source" | "legacy_system";

export interface Governance {
  ownerId?: string;
  ownerName?: string;
  department?: string;
  steward?: string;
  lastVerifiedBy?: string;
  lastVerifiedAt?: string;
  verification: Verification;
  sensitivity: Confidentiality;
  retention?: string;
  source: SourceType;
  sourceConfidence?: "low" | "medium" | "high";
}

// ---------- Knowledge: meetings, decisions, action items ----------
export type MeetingType =
  | "Board" | "Sporting" | "Recruitment" | "Scouting review" | "Transfer committee"
  | "Medical" | "Coaching staff" | "Academy review" | "Finance review" | "Compliance"
  | "Operations" | "Sponsor" | "Match review" | "Season planning" | "Emergency";

export interface Meeting {
  id: string;
  title: string;
  type: MeetingType;
  date: string;
  department: string;
  organizer: string;
  participants: string[];
  agenda: string[];
  transcript: string;
  summary: string;
  keyTopics: string[];
  decisionIds: string[];
  actionItemIds: string[];
  linkedRecords: LinkedRef[];
  confidentiality: Confidentiality;
  source: SourceType;
  status: "draft" | "reviewed" | "approved" | "archived";
  reviewed: boolean;
}

export interface Decision {
  id: string;
  title: string;
  description: string;
  decisionType: "strategic" | "operational" | "financial" | "sporting" | "compliance" | "people";
  meetingId?: string;
  owner: string;
  approvers: string[];
  decisionDate: string;
  effectiveDate: string;
  rationale: string;
  riskNotes?: string;
  financialImpact?: string;
  legalImpact?: string;
  status: "proposed" | "approved" | "rejected" | "superseded" | "archived";
  linkedRecords: LinkedRef[];
  followUpTaskIds: string[];
  confidentiality: Confidentiality;
}

export interface ActionItem {
  id: string;
  meetingId?: string;
  title: string;
  description?: string;
  owner: string;
  assignee: string;
  dueDate: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: "open" | "in_progress" | "blocked" | "done" | "cancelled";
  linkedRecord?: LinkedRef;
  completionNotes?: string;
}

// ---------- Linked records (relationship graph) ----------
export type LinkedRecordType =
  | "player" | "staff" | "team" | "match" | "training" | "medical" | "scouting"
  | "deal" | "contract" | "document" | "compliance" | "facility" | "booking"
  | "finance" | "stakeholder" | "agent" | "sponsor" | "vendor" | "meeting"
  | "decision" | "task" | "workflow" | "request" | "risk" | "partner_club";

export type RelationshipType =
  | "owns" | "belongs_to" | "assigned_to" | "responsible_for" | "related_to"
  | "discussed_in" | "approved_by" | "blocked_by" | "evidence_for" | "document_for"
  | "contract_for" | "payment_for" | "medical_record_for" | "scouting_source_for"
  | "transfer_source_for" | "guardian_of" | "agent_of" | "vendor_for" | "sponsor_of";

export interface LinkedRef {
  type: LinkedRecordType;
  id: string;
  label: string;
  relationship?: RelationshipType;
}

// ---------- Stakeholders / CRM ----------
export type StakeholderType =
  | "Sponsor" | "Commercial partner" | "Supplier/vendor" | "Agent/intermediary"
  | "Federation" | "League contact" | "Government" | "School partner"
  | "Medical provider" | "Travel provider" | "Hotel" | "Equipment supplier"
  | "Media" | "Broadcasting" | "Legal advisor" | "Finance advisor"
  | "Insurance" | "Other club" | "Academy partner" | "Community" | "Alumni" | "Donor";

export interface StakeholderOrganization {
  id: string;
  name: string;
  type: StakeholderType;
  industry?: string;
  country: string;
  city?: string;
  website?: string;
  primaryContactId?: string;
  relationshipOwner: string;
  relationshipStatus: "prospect" | "active" | "renewing" | "at_risk" | "dormant" | "ended";
  tags?: string[];
  // Sponsor-specific (optional)
  tier?: "Title" | "Platinum" | "Gold" | "Silver" | "Bronze" | "Activation";
  contractStart?: string;
  contractEnd?: string;
  annualValue?: number; // financial_restricted
  renewalProbability?: number; // 0-100
  obligations?: string[];
  notes?: string;
}

export interface StakeholderContact {
  id: string;
  organizationId: string;
  firstName: string;
  lastName: string;
  role: string;
  email?: string;
  phone?: string;
  preferredChannel?: "email" | "phone" | "chat" | "in_person";
  notes?: string;
}

// ---------- Workflows / processes ----------
export type WorkflowCategory =
  | "Onboarding" | "Contracts" | "Transfers" | "Medical" | "Matchday"
  | "Scouting" | "Commercial" | "Operations" | "Compliance" | "Finance"
  | "Governance" | "Season";

export interface WorkflowStep {
  id: string;
  label: string;
  owner: string;
  requiresApproval?: boolean;
  requiredFields?: string[];
  requiredDocuments?: string[];
  slaDays?: number;
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  category: WorkflowCategory;
  description: string;
  department: string;
  trigger: string;
  steps: WorkflowStep[];
  defaultOwner: string;
  notifications: string[];
}

export interface WorkflowInstance {
  id: string;
  templateId: string;
  templateName: string;
  category: WorkflowCategory;
  title: string;
  startedAt: string;
  owner: string;
  currentStepIndex: number;
  stepStates: { stepId: string; status: "pending" | "in_progress" | "approved" | "blocked" | "done"; notedAt?: string; note?: string }[];
  linkedRecord?: LinkedRef;
  status: "active" | "blocked" | "completed" | "cancelled";
  dueDate?: string;
  notes?: string;
}

// ---------- Internal requests / form builder ----------
export type RequestFormType =
  | "Player onboarding" | "Transfer target proposal" | "Scouting assignment"
  | "Contract review" | "Medical appointment" | "Facility booking"
  | "Equipment request" | "Travel request" | "Expense / payment"
  | "Compliance evidence" | "Document upload" | "Sponsor activation"
  | "IT / access" | "Data correction";

export interface InternalRequest {
  id: string;
  formType: RequestFormType;
  title: string;
  submittedBy: string;
  department: string;
  createdAt: string;
  dueDate?: string;
  priority: "low" | "medium" | "high" | "urgent";
  assignedOwner?: string;
  approvers?: string[];
  status: "submitted" | "triaged" | "in_progress" | "waiting" | "approved" | "rejected" | "completed" | "cancelled";
  fields: { label: string; value: string }[];
  linkedRecord?: LinkedRef;
  notes?: string;
}

// ---------- Risk register ----------
export type RiskCategory =
  | "sporting" | "transfer" | "contract" | "finance" | "compliance" | "medical"
  | "safeguarding" | "facility" | "operational" | "reputational" | "data_privacy"
  | "stakeholder" | "legal";

export interface Risk {
  id: string;
  title: string;
  category: RiskCategory;
  description: string;
  owner: string;
  likelihood: 1 | 2 | 3 | 4 | 5;
  impact: 1 | 2 | 3 | 4 | 5;
  mitigation: string;
  linkedRecords: LinkedRef[];
  status: "open" | "monitoring" | "mitigated" | "accepted" | "closed";
  reviewDate: string;
}

// ---------- Data quality ----------
export interface QualityRule {
  id: string;
  entity: string;
  rule: string;
  severity: "low" | "medium" | "high" | "critical";
  description: string;
}

export interface QualityIssue {
  id: string;
  ruleId: string;
  entity: string;
  recordLabel: string;
  recordRef?: LinkedRef;
  severity: "low" | "medium" | "high" | "critical";
  owner: string;
  suggestedFix: string;
  status: "open" | "reviewed" | "waived" | "fixed";
  waivedReason?: string;
  waivedUntil?: string;
  detectedAt: string;
}

// ---------- Custom fields config ----------
export type FieldType =
  | "text" | "long_text" | "number" | "currency" | "date" | "date_range"
  | "select" | "multi_select" | "checkbox" | "person_ref" | "record_ref"
  | "document_ref" | "url" | "email" | "phone" | "rating" | "percentage" | "confidential_note";

export interface CustomField {
  id: string;
  entity: string;
  name: string;
  type: FieldType;
  required: boolean;
  visibleToRoles: string[];
  example?: string;
}

// ---------- Snapshots / archive ----------
export interface Snapshot {
  id: string;
  title: string;
  scope: "Squad" | "Staff" | "Contracts" | "Budget" | "Transfer window" | "Performance" | "Compliance" | "Board pack" | "Decisions";
  season: string;
  capturedAt: string;
  capturedBy: string;
  summary: string;
  recordCount: number;
}

// ---------- Communication log ----------
export interface CommunicationLog {
  id: string;
  date: string;
  channel: "email" | "phone" | "meeting" | "chat" | "in_person" | "video" | "letter" | "other";
  subject: string;
  summary: string;
  participants: string[];
  related?: LinkedRef;
  confidentiality: Confidentiality;
  owner: string;
  followUpTaskId?: string;
}

// ---------- Partner clubs ----------
export interface PartnerClub {
  id: string;
  name: string;
  country: string;
  level: string;
  relationshipType: "owned" | "affiliate" | "feeder" | "loan_partner" | "academy_partner" | "scouting_partner" | "friendly" | "historical";
  primaryContact: string;
  notes?: string;
}

// =============================================================
// DEMO DATA
// =============================================================

export const meetings: Meeting[] = [
  {
    id: "mt-1", title: "Board meeting — Winter 2026 transfer budget", type: "Board",
    date: d(-3), department: "Executive", organizer: "Christoph Freund",
    participants: ["Christoph Freund", "Carlos Mendes", "Inês Almeida (Chair)", "Rui Carvalho"],
    agenda: ["Budget review", "Adebayo deal sign-off threshold", "Outgoing strategy", "Reserves position"],
    transcript: "Chair opened the meeting at 09:00. Hasan presented three priority targets and a revised €18m gross budget. Carlos confirmed €4.2m headroom after wage bill adjustments. The board agreed to raise the GM approval threshold from €5m to €8m and require board sign-off above that level. Rui flagged that the Adebayo profile fits the tactical plan; medical assessment to be scheduled. Action: prepare board pack appendix for transfer committee.",
    summary: "Board approved a €18m gross winter window envelope and raised the GM approval threshold to €8m. Adebayo deal cleared to proceed to medical and negotiation under sporting director leadership.",
    keyTopics: ["Transfer budget", "Approval thresholds", "Adebayo deal"],
    decisionIds: ["dc-1", "dc-2"],
    actionItemIds: ["ai-1", "ai-2"],
    linkedRecords: [
      { type: "deal", id: "d-1", label: "Adebayo — incoming", relationship: "discussed_in" },
      { type: "finance", id: "fr-3", label: "Transfer fees (incoming) FY25/26", relationship: "related_to" },
    ],
    confidentiality: "board_restricted", source: "manual_entry", status: "approved", reviewed: true,
  },
  {
    id: "mt-2", title: "Recruitment meeting — January priority shortlist", type: "Recruitment",
    date: d(-5), department: "Sporting", organizer: "Christoph Freund",
    participants: ["Christoph Freund", "Miguel Ferreira", "Rui Carvalho", "Joana Costa"],
    agenda: ["Shortlist review", "Position priorities", "Budget fit", "Style fit scoring"],
    transcript: "Miguel presented three priority targets (positions: ST, CB, RW). Rui confirmed style fit for the ST profile is excellent; the CB profile carries a character-risk flag the scouts will follow up on. Joana shared performance comparables. Decision: shortlist the ST as priority 1 and approve the RW for monitoring. CB held pending two further live observations.",
    summary: "ST target promoted to priority shortlist. RW kept on monitor. CB on hold pending more scouting evidence.",
    keyTopics: ["Shortlist", "Style fit", "Character risk"],
    decisionIds: ["dc-3"],
    actionItemIds: ["ai-3"],
    linkedRecords: [
      { type: "scouting", id: "tg-1", label: "Priority shortlist", relationship: "related_to" },
      { type: "deal", id: "d-1", label: "Adebayo deal", relationship: "related_to" },
    ],
    confidentiality: "confidential", source: "meeting_transcript", status: "reviewed", reviewed: true,
  },
  {
    id: "mt-3", title: "Medical — return-to-play review (3 players)", type: "Medical",
    date: d(-2), department: "Medical", organizer: "Ana Silva",
    participants: ["Ana Silva", "Pedro Almeida", "Rui Carvalho"],
    agenda: ["Player A hamstring", "Player B ACL late-stage rehab", "Player C concussion protocol"],
    transcript: "Player A cleared for full contact training, available for next matchday. Player B progressed to high-intensity running, projected return in 4 weeks; recommend caution on minutes load. Player C completed graduated return-to-play, cleared.",
    summary: "Two players cleared, one progressed to high-intensity. Coaching staff briefed on minutes management.",
    keyTopics: ["Return-to-play", "Minutes management"],
    decisionIds: ["dc-4"],
    actionItemIds: ["ai-4"],
    linkedRecords: [
      { type: "medical", id: "med-1", label: "Player A — hamstring", relationship: "discussed_in" },
      { type: "medical", id: "med-2", label: "Player B — ACL rehab", relationship: "discussed_in" },
    ],
    confidentiality: "medical_restricted", source: "manual_entry", status: "approved", reviewed: true,
  },
  {
    id: "mt-4", title: "Academy pathway review — U19 to First Team", type: "Academy review",
    date: d(-6), department: "Academy", organizer: "Nuno Pereira",
    participants: ["Nuno Pereira", "Rui Carvalho", "Christoph Freund", "Tiago Lopes"],
    agenda: ["Top 3 U19 prospects", "First-team training invitations", "Development plan updates"],
    transcript: "Three U19 players identified for first-team training rotation. Development plans updated for technical and physical work. One player flagged for U21 promotion mid-season subject to performance.",
    summary: "Three U19 players entering first-team training rotation; one tracked for U21 promotion.",
    keyTopics: ["Academy pathway", "First-team integration"],
    decisionIds: ["dc-5"], actionItemIds: ["ai-5"],
    linkedRecords: [{ type: "team", id: "t-4", label: "U19", relationship: "related_to" }],
    confidentiality: "internal", source: "manual_entry", status: "approved", reviewed: true,
  },
  {
    id: "mt-5", title: "Sponsor renewal — Nordic Performance", type: "Sponsor",
    date: d(-1), department: "Commercial", organizer: "Christoph Freund",
    participants: ["Christoph Freund", "Carlos Mendes", "Nordic Performance team"],
    agenda: ["Renewal terms", "Activation roadmap", "Hospitality"],
    transcript: "Renewal discussions positive; partner asked for additional matchday hospitality and one social content series. Indicative renewal value increase of 12%. Decision deferred to finance committee.",
    summary: "Renewal direction agreed in principle; terms to be finalized with finance committee.",
    keyTopics: ["Renewal", "Activation", "Hospitality"],
    decisionIds: ["dc-6"], actionItemIds: ["ai-6"],
    linkedRecords: [{ type: "sponsor", id: "so-1", label: "Nordic Performance", relationship: "discussed_in" }],
    confidentiality: "financial_restricted", source: "manual_entry", status: "reviewed", reviewed: true,
  },
  {
    id: "mt-6", title: "Compliance — Federation licensing evidence", type: "Compliance",
    date: d(-4), department: "Compliance", organizer: "Sofia Rocha",
    participants: ["Sofia Rocha", "Carlos Mendes", "Christoph Freund"],
    agenda: ["Licensing checklist", "Outstanding evidence", "Submission deadline"],
    transcript: "Three outstanding evidence items: youth safeguarding policy attestation, financial fair play schedule, facility certificate. Owners assigned. Submission scheduled within 10 days.",
    summary: "Licensing submission on track; three evidence items still open with assigned owners.",
    keyTopics: ["Licensing", "Evidence"], decisionIds: ["dc-7"], actionItemIds: ["ai-7"],
    linkedRecords: [{ type: "compliance", id: "c-1", label: "Federation license", relationship: "discussed_in" }],
    confidentiality: "internal", source: "manual_entry", status: "approved", reviewed: true,
  },
  {
    id: "mt-7", title: "Match review — Matchday 14", type: "Match review",
    date: d(0), department: "Coaching", organizer: "Rui Carvalho",
    participants: ["Rui Carvalho", "Joana Costa", "Pedro Almeida"],
    agenda: ["Tactical review", "Set-piece review", "Load and recovery"],
    transcript: "Build-up structure improved; defensive transitions remain a concern. Set-piece conversion improved week-on-week. Two players flagged for elevated load; recovery plan agreed.",
    summary: "Build-up improvements confirmed; defensive transitions remain the focus. Recovery plans for two players.",
    keyTopics: ["Tactics", "Set pieces", "Load"], decisionIds: [], actionItemIds: ["ai-8"],
    linkedRecords: [{ type: "match", id: "m-1", label: "Matchday 14", relationship: "discussed_in" }],
    confidentiality: "internal", source: "manual_entry", status: "draft", reviewed: false,
  },
];

export const decisions: Decision[] = [
  {
    id: "dc-1", title: "Approve €18m winter transfer envelope",
    description: "Authorize a gross spending envelope of €18m for the Winter 2026 window across all positions.",
    decisionType: "financial", meetingId: "mt-1", owner: "Christoph Freund",
    approvers: ["Board"], decisionDate: d(-3), effectiveDate: d(-3),
    rationale: "Aligns with FY25/26 sporting plan and cashflow projections; supports two priority signings and one strategic loan.",
    riskNotes: "Currency exposure and add-on triggers to be reviewed monthly.",
    financialImpact: "Up to €18m gross with €2.3m add-on contingency.",
    status: "approved",
    linkedRecords: [
      { type: "finance", id: "fr-3", label: "Transfer fees (incoming)", relationship: "related_to" },
      { type: "meeting", id: "mt-1", label: "Board meeting Q4", relationship: "discussed_in" },
    ],
    followUpTaskIds: ["ai-1"], confidentiality: "board_restricted",
  },
  {
    id: "dc-2", title: "Raise GM approval threshold to €8m",
    description: "Deals above €8m require full board sign-off; below the threshold the GM may approve with sporting director endorsement.",
    decisionType: "strategic", meetingId: "mt-1", owner: "Inês Almeida",
    approvers: ["Board"], decisionDate: d(-3), effectiveDate: d(-3),
    rationale: "Reflects evolving sporting strategy and recent governance review.",
    legalImpact: "Update internal authorities matrix and signature card.",
    status: "approved",
    linkedRecords: [{ type: "meeting", id: "mt-1", label: "Board meeting Q4", relationship: "discussed_in" }],
    followUpTaskIds: ["ai-2"], confidentiality: "board_restricted",
  },
  {
    id: "dc-3", title: "Shortlist ST priority target",
    description: "Promote ST target to active shortlist; advance to formal contact stage.",
    decisionType: "sporting", meetingId: "mt-2", owner: "Christoph Freund",
    approvers: ["Sporting Director"], decisionDate: d(-5), effectiveDate: d(-5),
    rationale: "Profile matches tactical needs and budget envelope.",
    status: "approved",
    linkedRecords: [{ type: "deal", id: "d-1", label: "Adebayo", relationship: "related_to" }],
    followUpTaskIds: ["ai-3"], confidentiality: "confidential",
  },
  {
    id: "dc-4", title: "Delay Player B return-to-play",
    description: "Extend rehab phase by 2 weeks; reintroduce contact training only after performance test pass.",
    decisionType: "operational", meetingId: "mt-3", owner: "Ana Silva",
    approvers: ["Medical lead", "Head Coach"], decisionDate: d(-2), effectiveDate: d(-2),
    rationale: "Player asymmetry indicators above acceptable threshold; conservative protocol preferred.",
    status: "approved",
    linkedRecords: [{ type: "medical", id: "med-2", label: "Player B — ACL", relationship: "related_to" }],
    followUpTaskIds: ["ai-4"], confidentiality: "medical_restricted",
  },
  {
    id: "dc-5", title: "Promote U19 player to first-team training rotation",
    description: "Add to senior training rotation 2x weekly with periodic minutes in U21 fixtures.",
    decisionType: "people", meetingId: "mt-4", owner: "Nuno Pereira",
    approvers: ["Head Coach"], decisionDate: d(-6), effectiveDate: d(-6),
    rationale: "Strong training metrics and U19 performance trend.",
    status: "approved",
    linkedRecords: [{ type: "team", id: "t-4", label: "U19", relationship: "related_to" }],
    followUpTaskIds: ["ai-5"], confidentiality: "internal",
  },
  {
    id: "dc-6", title: "Renew Nordic Performance package (indicative)",
    description: "Proceed with renewal at indicative +12% value, including expanded hospitality and content series.",
    decisionType: "financial", meetingId: "mt-5", owner: "Christoph Freund",
    approvers: ["Finance committee"], decisionDate: d(-1), effectiveDate: d(7),
    rationale: "Strong activation history and renewal probability of 72%.",
    financialImpact: "Annual contract value increase ~12%.",
    status: "proposed",
    linkedRecords: [{ type: "sponsor", id: "so-1", label: "Nordic Performance", relationship: "related_to" }],
    followUpTaskIds: ["ai-6"], confidentiality: "financial_restricted",
  },
  {
    id: "dc-7", title: "Submit Federation licensing pack within 10 days",
    description: "Finalize three outstanding evidence items and submit dossier.",
    decisionType: "compliance", meetingId: "mt-6", owner: "Sofia Rocha",
    approvers: ["General Manager"], decisionDate: d(-4), effectiveDate: d(-4),
    rationale: "Licensing window closing; risk of provisional status if missed.",
    status: "approved",
    linkedRecords: [{ type: "compliance", id: "c-1", label: "Federation license", relationship: "related_to" }],
    followUpTaskIds: ["ai-7"], confidentiality: "internal",
  },
];

export const actionItems: ActionItem[] = [
  { id: "ai-1", meetingId: "mt-1", title: "Prepare board pack appendix for transfer committee", owner: "Christoph Freund", assignee: "Christoph Freund", dueDate: d(2), priority: "high", status: "in_progress", linkedRecord: { type: "decision", id: "dc-1", label: "Approve €18m envelope" } },
  { id: "ai-2", meetingId: "mt-1", title: "Update authorities matrix and signature card", owner: "Carlos Mendes", assignee: "Carlos Mendes", dueDate: d(5), priority: "medium", status: "open", linkedRecord: { type: "decision", id: "dc-2", label: "Raise threshold" } },
  { id: "ai-3", meetingId: "mt-2", title: "Initiate formal contact for ST target via intermediary", owner: "Christoph Freund", assignee: "Christoph Freund", dueDate: d(3), priority: "urgent", status: "in_progress", linkedRecord: { type: "deal", id: "d-1", label: "Adebayo deal" } },
  { id: "ai-4", meetingId: "mt-3", title: "Reassess Player B in 14 days, post performance test", owner: "Ana Silva", assignee: "Pedro Almeida", dueDate: d(14), priority: "high", status: "open", linkedRecord: { type: "medical", id: "med-2", label: "Player B" } },
  { id: "ai-5", meetingId: "mt-4", title: "Adjust U19 training schedule for promoted player", owner: "Nuno Pereira", assignee: "Tiago Lopes", dueDate: d(1), priority: "medium", status: "done", linkedRecord: { type: "team", id: "t-4", label: "U19" } },
  { id: "ai-6", meetingId: "mt-5", title: "Send renewal term sheet to Nordic Performance", owner: "Christoph Freund", assignee: "Carlos Mendes", dueDate: d(4), priority: "high", status: "open", linkedRecord: { type: "sponsor", id: "so-1", label: "Nordic Performance" } },
  { id: "ai-7", meetingId: "mt-6", title: "Collect safeguarding attestation and FFP schedule", owner: "Sofia Rocha", assignee: "Sofia Rocha", dueDate: d(6), priority: "urgent", status: "in_progress", linkedRecord: { type: "compliance", id: "c-1", label: "Federation license" } },
  { id: "ai-8", meetingId: "mt-7", title: "Defensive transitions session plan", owner: "Rui Carvalho", assignee: "Rui Carvalho", dueDate: d(2), priority: "medium", status: "open" },
];

// ---------- Stakeholders ----------
export const stakeholderOrganizations: StakeholderOrganization[] = [
  { id: "so-1", name: "Nordic Performance", type: "Sponsor", industry: "Sportswear", country: "Sweden", city: "Stockholm", website: "nordicperformance.example", primaryContactId: "sc-1", relationshipOwner: "Christoph Freund", relationshipStatus: "renewing", tags: ["primary kit"], tier: "Platinum", contractStart: "2023-07-01", contractEnd: d(60), annualValue: 6_500_000, renewalProbability: 72, obligations: ["Kit branding", "10 matchday hospitality", "2 content series/year"] },
  { id: "so-2", name: "Banco Atlântico", type: "Sponsor", industry: "Banking", country: "Portugal", city: "Lisbon", primaryContactId: "sc-2", relationshipOwner: "Christoph Freund", relationshipStatus: "active", tags: ["sleeve"], tier: "Gold", contractStart: "2024-07-01", contractEnd: "2027-06-30", annualValue: 2_400_000, renewalProbability: 60, obligations: ["Sleeve branding", "Stadium signage"] },
  { id: "so-3", name: "AeroTrans Airlines", type: "Commercial partner", industry: "Aviation", country: "Portugal", relationshipOwner: "Sofia Rocha", relationshipStatus: "active", tags: ["travel partner"], tier: "Silver", contractEnd: "2026-06-30", annualValue: 900_000, renewalProbability: 80, obligations: ["Charter rights", "Airport hospitality"] },
  { id: "so-4", name: "MedaClinic Group", type: "Medical provider", country: "Portugal", relationshipOwner: "Ana Silva", relationshipStatus: "active", tags: ["imaging", "diagnostics"], contractEnd: "2026-12-31" },
  { id: "so-5", name: "GreenPitch Maintenance", type: "Supplier/vendor", country: "Portugal", relationshipOwner: "Sofia Rocha", relationshipStatus: "active", tags: ["turf"], contractEnd: "2026-06-30" },
  { id: "so-6", name: "Estrela Sports Agency", type: "Agent/intermediary", country: "Portugal", relationshipOwner: "Christoph Freund", relationshipStatus: "active", tags: ["represents 3 players"] },
  { id: "so-7", name: "Iberian Talent Group", type: "Agent/intermediary", country: "Spain", relationshipOwner: "Christoph Freund", relationshipStatus: "active", tags: ["represents 2 targets"] },
  { id: "so-8", name: "Federação Portuguesa de Futebol", type: "Federation", country: "Portugal", relationshipOwner: "Sofia Rocha", relationshipStatus: "active" },
  { id: "so-9", name: "Liga Portugal", type: "League contact", country: "Portugal", relationshipOwner: "Sofia Rocha", relationshipStatus: "active" },
  { id: "so-10", name: "Lisbon City Council — Sports", type: "Government", country: "Portugal", relationshipOwner: "Sofia Rocha", relationshipStatus: "active" },
  { id: "so-11", name: "Escola Internacional de Lisboa", type: "School partner", country: "Portugal", relationshipOwner: "Nuno Pereira", relationshipStatus: "active", tags: ["academy schooling"] },
  { id: "so-12", name: "Colégio São José", type: "School partner", country: "Portugal", relationshipOwner: "Nuno Pereira", relationshipStatus: "active" },
  { id: "so-13", name: "RTP Sports", type: "Media", country: "Portugal", relationshipOwner: "Christoph Freund", relationshipStatus: "active" },
  { id: "so-14", name: "Eleven Sports Iberia", type: "Broadcasting", country: "Portugal", relationshipOwner: "Christoph Freund", relationshipStatus: "active" },
  { id: "so-15", name: "EquipKit Pro", type: "Equipment supplier", country: "Italy", relationshipOwner: "Sofia Rocha", relationshipStatus: "active" },
  { id: "so-16", name: "TraveLogic", type: "Travel provider", country: "Portugal", relationshipOwner: "Sofia Rocha", relationshipStatus: "active" },
  { id: "so-17", name: "Hotel Atlantis Cascais", type: "Hotel", country: "Portugal", relationshipOwner: "Sofia Rocha", relationshipStatus: "active" },
];

export const stakeholderContacts: StakeholderContact[] = [
  { id: "sc-1", organizationId: "so-1", firstName: "Elin", lastName: "Berg", role: "Head of Partnerships", email: "elin@nordicperformance.example", phone: "+46 7X XXX XXX", preferredChannel: "email" },
  { id: "sc-2", organizationId: "so-2", firstName: "Tomás", lastName: "Vieira", role: "VP Sponsorships", email: "tvieira@banco.example", preferredChannel: "phone" },
  { id: "sc-3", organizationId: "so-3", firstName: "Mafalda", lastName: "Rocha", role: "Account Director", email: "m.rocha@aerotrans.example" },
  { id: "sc-4", organizationId: "so-4", firstName: "Dr. Ricardo", lastName: "Pinto", role: "Medical Director", email: "r.pinto@medaclinic.example", preferredChannel: "phone" },
  { id: "sc-5", organizationId: "so-6", firstName: "Bruno", lastName: "Faria", role: "Senior Agent", email: "bruno@estrela.example", preferredChannel: "phone" },
  { id: "sc-6", organizationId: "so-7", firstName: "Lucía", lastName: "Hernández", role: "Director", email: "lucia@iberiantalent.example" },
  { id: "sc-7", organizationId: "so-8", firstName: "Henrique", lastName: "Lobo", role: "Licensing Officer", email: "h.lobo@fpf.example" },
  { id: "sc-8", organizationId: "so-11", firstName: "Catarina", lastName: "Marques", role: "Schooling Coordinator", email: "c.marques@eil.example" },
];

// ---------- Workflows ----------
export const workflowTemplates: WorkflowTemplate[] = [
  {
    id: "wt-1", name: "New player onboarding", category: "Onboarding", description: "End-to-end intake of a newly signed player.", department: "Sporting",
    trigger: "New player created or transfer completed",
    defaultOwner: "Operations Manager",
    notifications: ["Sporting Director", "Operations", "Medical", "Finance"],
    steps: [
      { id: "s1", label: "Create player record", owner: "Operations", requiredFields: ["DOB", "Nationality", "Position", "Team"] },
      { id: "s2", label: "Collect ID, passport, work permit", owner: "Operations", requiredDocuments: ["Player ID/passport"] },
      { id: "s3", label: "Federation registration", owner: "Compliance", slaDays: 5 },
      { id: "s4", label: "Contract attached & signed", owner: "Legal", requiredDocuments: ["Player contract"] },
      { id: "s5", label: "Medical baseline assessment", owner: "Medical" },
      { id: "s6", label: "Squad number & kit assigned", owner: "Operations" },
      { id: "s7", label: "First-day induction", owner: "Operations" },
    ],
  },
  { id: "wt-2", name: "Youth player guardian/consent onboarding", category: "Onboarding", description: "Mandatory safeguarding intake for minors.", department: "Academy", trigger: "Minor player created", defaultOwner: "Academy Director", notifications: ["Academy", "Compliance"], steps: [
    { id: "s1", label: "Capture guardian details", owner: "Academy", requiresApproval: true },
    { id: "s2", label: "Signed consent form", owner: "Academy", requiredDocuments: ["Guardian consent"] },
    { id: "s3", label: "Schooling coordination", owner: "Academy" },
    { id: "s4", label: "Safeguarding briefing", owner: "Compliance" },
  ]},
  { id: "wt-3", name: "Staff onboarding", category: "Onboarding", description: "New staff member intake.", department: "Operations", trigger: "Manual start", defaultOwner: "Operations", notifications: ["HR", "Finance"], steps: [
    { id: "s1", label: "Contract signed", owner: "Legal" },
    { id: "s2", label: "Licenses & certifications collected", owner: "HR" },
    { id: "s3", label: "IT access provisioned", owner: "Operations" },
    { id: "s4", label: "Code of conduct acknowledged", owner: "Compliance" },
  ]},
  { id: "wt-4", name: "Contract renewal", category: "Contracts", description: "Initiate and approve renewal terms.", department: "Sporting", trigger: "Contract expiring in 180 days", defaultOwner: "Sporting Director", notifications: ["Finance", "Legal", "Sporting"], steps: [
    { id: "s1", label: "Performance & fit review", owner: "Sporting" },
    { id: "s2", label: "Term sheet drafted", owner: "Legal", requiresApproval: true },
    { id: "s3", label: "Finance approval", owner: "Finance", requiresApproval: true },
    { id: "s4", label: "Agent negotiation", owner: "Sporting" },
    { id: "s5", label: "Board threshold check", owner: "GM", requiresApproval: true },
    { id: "s6", label: "Signed renewal", owner: "Legal", requiredDocuments: ["Renewal addendum"] },
  ]},
  { id: "wt-5", name: "Incoming transfer", category: "Transfers", description: "Bring a player in from another club.", department: "Sporting", trigger: "Transfer deal reaches negotiation", defaultOwner: "Sporting Director", notifications: ["Finance", "Legal", "Medical", "Compliance"], steps: [
    { id: "s1", label: "Sporting approval", owner: "Sporting", requiresApproval: true },
    { id: "s2", label: "Agent declaration", owner: "Legal" },
    { id: "s3", label: "Medical assessment", owner: "Medical" },
    { id: "s4", label: "Finance approval", owner: "Finance", requiresApproval: true },
    { id: "s5", label: "Contract agreed & signed", owner: "Legal", requiredDocuments: ["Transfer agreement", "Player contract"] },
    { id: "s6", label: "Federation registration", owner: "Compliance", slaDays: 3 },
    { id: "s7", label: "Onboarding workflow triggered", owner: "Operations" },
  ]},
  { id: "wt-6", name: "Outgoing transfer", category: "Transfers", description: "Sell or release a player.", department: "Sporting", trigger: "Outgoing deal opened", defaultOwner: "Sporting Director", notifications: ["Finance", "Legal", "Compliance"], steps: [
    { id: "s1", label: "Sporting approval to sell", owner: "Sporting", requiresApproval: true },
    { id: "s2", label: "Terms negotiated", owner: "Sporting" },
    { id: "s3", label: "Finance approval", owner: "Finance", requiresApproval: true },
    { id: "s4", label: "Documents signed", owner: "Legal" },
    { id: "s5", label: "Deregistration", owner: "Compliance" },
  ]},
  { id: "wt-7", name: "Loan deal", category: "Transfers", description: "Inbound or outbound loan.", department: "Sporting", trigger: "Loan opened", defaultOwner: "Sporting Director", notifications: ["Finance", "Compliance"], steps: [
    { id: "s1", label: "Loan terms drafted", owner: "Sporting" },
    { id: "s2", label: "Wage split confirmed", owner: "Finance", requiresApproval: true },
    { id: "s3", label: "Recall clauses agreed", owner: "Legal" },
    { id: "s4", label: "Registration updated", owner: "Compliance" },
  ]},
  { id: "wt-8", name: "Trialist evaluation", category: "Scouting", description: "Evaluate a trialist on-site.", department: "Sporting", trigger: "Manual start", defaultOwner: "Chief Scout", notifications: ["Coaching", "Medical"], steps: [
    { id: "s1", label: "Trialist consent & insurance", owner: "Legal" },
    { id: "s2", label: "On-pitch sessions", owner: "Coaching" },
    { id: "s3", label: "Scouting report", owner: "Scouting" },
    { id: "s4", label: "Recommendation", owner: "Sporting", requiresApproval: true },
  ]},
  { id: "wt-9", name: "Injury and return-to-play", category: "Medical", description: "Manage injury through to clearance.", department: "Medical", trigger: "Injury created", defaultOwner: "Club Doctor", notifications: ["Medical", "Coaching"], steps: [
    { id: "s1", label: "Diagnosis & severity", owner: "Medical" },
    { id: "s2", label: "Treatment plan", owner: "Medical" },
    { id: "s3", label: "Rehab progression", owner: "Medical" },
    { id: "s4", label: "Performance tests", owner: "Performance" },
    { id: "s5", label: "Return-to-play clearance", owner: "Medical", requiresApproval: true },
  ]},
  { id: "wt-10", name: "Matchday preparation", category: "Matchday", description: "Pre-match operational and sporting prep.", department: "Operations", trigger: "Match scheduled", defaultOwner: "Operations Manager", notifications: ["Coaching", "Operations", "Medical"], steps: [
    { id: "s1", label: "Travel & accommodation booked", owner: "Operations" },
    { id: "s2", label: "Squad confirmed", owner: "Coaching" },
    { id: "s3", label: "Kit & equipment ready", owner: "Operations" },
    { id: "s4", label: "Medical kit & protocols", owner: "Medical" },
    { id: "s5", label: "Matchday briefing", owner: "Coaching" },
  ]},
  { id: "wt-11", name: "Post-match review", category: "Matchday", description: "Tactical, performance, and medical review.", department: "Coaching", trigger: "Match completed", defaultOwner: "Head Coach", notifications: ["Coaching", "Performance", "Medical"], steps: [
    { id: "s1", label: "Tactical review", owner: "Coaching" },
    { id: "s2", label: "Performance debrief", owner: "Performance" },
    { id: "s3", label: "Recovery plan", owner: "Medical" },
  ]},
  { id: "wt-12", name: "Scouting target approval", category: "Scouting", description: "Promote target into the recruitment funnel.", department: "Sporting", trigger: "Manual start", defaultOwner: "Sporting Director", notifications: ["Sporting"], steps: [
    { id: "s1", label: "Initial scouting evidence", owner: "Scouting" },
    { id: "s2", label: "Style fit assessment", owner: "Coaching" },
    { id: "s3", label: "Sporting director approval", owner: "Sporting", requiresApproval: true },
  ]},
  { id: "wt-13", name: "Sponsor renewal", category: "Commercial", description: "Renew a partner agreement.", department: "Commercial", trigger: "Sponsor agreement expiring", defaultOwner: "Sporting Director", notifications: ["Finance", "Commercial"], steps: [
    { id: "s1", label: "Renewal proposal drafted", owner: "Commercial" },
    { id: "s2", label: "Terms negotiated", owner: "Commercial" },
    { id: "s3", label: "Finance committee approval", owner: "Finance", requiresApproval: true },
    { id: "s4", label: "Signed renewal", owner: "Legal" },
  ]},
  { id: "wt-14", name: "Facility maintenance issue", category: "Operations", description: "Investigate, schedule, and close out a facility issue.", department: "Operations", trigger: "Issue reported", defaultOwner: "Operations Manager", notifications: ["Operations"], steps: [
    { id: "s1", label: "Triage & severity", owner: "Operations" },
    { id: "s2", label: "Vendor engaged", owner: "Operations" },
    { id: "s3", label: "Work completed", owner: "Vendor" },
    { id: "s4", label: "Inspection sign-off", owner: "Operations" },
  ]},
  { id: "wt-15", name: "Compliance evidence submission", category: "Compliance", description: "Collect and submit evidence for a requirement.", department: "Compliance", trigger: "Compliance item due in 30 days", defaultOwner: "Operations Manager", notifications: ["Compliance"], steps: [
    { id: "s1", label: "Evidence collected", owner: "Owner" },
    { id: "s2", label: "Reviewer sign-off", owner: "Compliance", requiresApproval: true },
    { id: "s3", label: "Submission", owner: "Compliance" },
  ]},
  { id: "wt-16", name: "Budget approval", category: "Finance", description: "Approve a budget request.", department: "Finance", trigger: "Budget request", defaultOwner: "Finance Officer", notifications: ["Finance", "GM"], steps: [
    { id: "s1", label: "Department justification", owner: "Department" },
    { id: "s2", label: "Finance review", owner: "Finance" },
    { id: "s3", label: "GM / Board approval", owner: "GM", requiresApproval: true },
  ]},
  { id: "wt-17", name: "Board decision approval", category: "Governance", description: "Move a proposed decision through approval.", department: "Executive", trigger: "Decision proposed", defaultOwner: "General Manager", notifications: ["Board"], steps: [
    { id: "s1", label: "Decision drafted", owner: "Owner" },
    { id: "s2", label: "Board review", owner: "Board" },
    { id: "s3", label: "Decision logged & communicated", owner: "GM" },
  ]},
  { id: "wt-18", name: "Document expiry renewal", category: "Operations", description: "Renew an expiring document.", department: "Operations", trigger: "Document expiry in 60 days", defaultOwner: "Document owner", notifications: ["Document owner"], steps: [
    { id: "s1", label: "Replacement document obtained", owner: "Owner" },
    { id: "s2", label: "Classification confirmed", owner: "Owner" },
    { id: "s3", label: "Linked record updated", owner: "Owner" },
  ]},
  { id: "wt-19", name: "Season setup", category: "Season", description: "Configure a new season.", department: "Operations", trigger: "Season created", defaultOwner: "General Manager", notifications: ["Sporting", "Finance", "Operations"], steps: [
    { id: "s1", label: "Squads created", owner: "Sporting" },
    { id: "s2", label: "Staff assignments", owner: "Operations" },
    { id: "s3", label: "Budget approved", owner: "Finance" },
    { id: "s4", label: "Compliance items created", owner: "Compliance" },
  ]},
  { id: "wt-20", name: "End-of-season review", category: "Season", description: "Wrap a season and capture snapshots.", department: "Executive", trigger: "Season end approaching", defaultOwner: "General Manager", notifications: ["All departments"], steps: [
    { id: "s1", label: "Department reviews submitted", owner: "Departments" },
    { id: "s2", label: "Snapshots captured", owner: "Operations" },
    { id: "s3", label: "Board pack prepared", owner: "GM" },
  ]},
];

export const workflowInstances: WorkflowInstance[] = [
  {
    id: "wi-1", templateId: "wt-5", templateName: "Incoming transfer", category: "Transfers",
    title: "Adebayo — Incoming transfer", startedAt: d(-7), owner: "Christoph Freund",
    currentStepIndex: 3, status: "active", dueDate: d(14),
    stepStates: [
      { stepId: "s1", status: "done", notedAt: d(-6) },
      { stepId: "s2", status: "done", notedAt: d(-5) },
      { stepId: "s3", status: "done", notedAt: d(-3) },
      { stepId: "s4", status: "in_progress" },
      { stepId: "s5", status: "pending" },
      { stepId: "s6", status: "pending" },
      { stepId: "s7", status: "pending" },
    ],
    linkedRecord: { type: "deal", id: "d-1", label: "Adebayo — incoming" },
  },
  {
    id: "wi-2", templateId: "wt-4", templateName: "Contract renewal", category: "Contracts",
    title: "Captain renewal — 2027 extension", startedAt: d(-14), owner: "Christoph Freund",
    currentStepIndex: 2, status: "active", dueDate: d(30),
    stepStates: [
      { stepId: "s1", status: "done" }, { stepId: "s2", status: "done" }, { stepId: "s3", status: "in_progress" },
      { stepId: "s4", status: "pending" }, { stepId: "s5", status: "pending" }, { stepId: "s6", status: "pending" },
    ],
    linkedRecord: { type: "contract", id: "ct-1", label: "Captain contract" },
  },
  {
    id: "wi-3", templateId: "wt-9", templateName: "Injury and return-to-play", category: "Medical",
    title: "Player B — ACL rehab RTP", startedAt: d(-90), owner: "Ana Silva",
    currentStepIndex: 2, status: "active", dueDate: d(28),
    stepStates: [
      { stepId: "s1", status: "done" }, { stepId: "s2", status: "done" }, { stepId: "s3", status: "in_progress" },
      { stepId: "s4", status: "pending" }, { stepId: "s5", status: "pending" },
    ],
    linkedRecord: { type: "medical", id: "med-2", label: "Player B — ACL" },
  },
  {
    id: "wi-4", templateId: "wt-13", templateName: "Sponsor renewal", category: "Commercial",
    title: "Nordic Performance — renewal", startedAt: d(-10), owner: "Christoph Freund",
    currentStepIndex: 1, status: "active", dueDate: d(45),
    stepStates: [
      { stepId: "s1", status: "done" }, { stepId: "s2", status: "in_progress" },
      { stepId: "s3", status: "pending" }, { stepId: "s4", status: "pending" },
    ],
    linkedRecord: { type: "sponsor", id: "so-1", label: "Nordic Performance" },
  },
  {
    id: "wi-5", templateId: "wt-15", templateName: "Compliance evidence submission", category: "Compliance",
    title: "Federation licensing pack", startedAt: d(-12), owner: "Sofia Rocha",
    currentStepIndex: 0, status: "blocked", dueDate: d(6),
    stepStates: [
      { stepId: "s1", status: "in_progress", note: "Safeguarding attestation outstanding" },
      { stepId: "s2", status: "pending" }, { stepId: "s3", status: "pending" },
    ],
    linkedRecord: { type: "compliance", id: "c-1", label: "Federation license" },
  },
  {
    id: "wi-6", templateId: "wt-1", templateName: "New player onboarding", category: "Onboarding",
    title: "Onboarding — Lucas Moreira", startedAt: d(-3), owner: "Sofia Rocha",
    currentStepIndex: 4, status: "active", dueDate: d(10),
    stepStates: [
      { stepId: "s1", status: "done" }, { stepId: "s2", status: "done" }, { stepId: "s3", status: "done" },
      { stepId: "s4", status: "done" }, { stepId: "s5", status: "in_progress" },
      { stepId: "s6", status: "pending" }, { stepId: "s7", status: "pending" },
    ],
    linkedRecord: { type: "player", id: "p-3", label: "Lucas Moreira" },
  },
];

// ---------- Internal requests ----------
export const internalRequests: InternalRequest[] = [
  { id: "rq-1", formType: "Transfer target proposal", title: "Propose target — central defender", submittedBy: "Miguel Ferreira", department: "Scouting", createdAt: d(-2), priority: "high", assignedOwner: "Christoph Freund", status: "triaged", fields: [{ label: "Position", value: "CB" }, { label: "Age", value: "23" }, { label: "Current club", value: "Confidential" }, { label: "Justification", value: "Profile fits long-term plan; aligned to budget envelope" }], linkedRecord: { type: "deal", id: "d-1", label: "Adebayo deal" } },
  { id: "rq-2", formType: "Facility booking", title: "Recovery pool session — Squad A", submittedBy: "Pedro Almeida", department: "Medical", createdAt: d(-1), dueDate: d(3), priority: "medium", assignedOwner: "Sofia Rocha", status: "approved", fields: [{ label: "Facility", value: "Pool" }, { label: "Date", value: "Saturday 09:00" }, { label: "Duration", value: "60 min" }] },
  { id: "rq-3", formType: "Medical appointment", title: "MRI — Player C follow-up", submittedBy: "Ana Silva", department: "Medical", createdAt: d(-1), dueDate: d(2), priority: "urgent", assignedOwner: "MedaClinic Group", status: "in_progress", fields: [{ label: "Scan type", value: "MRI knee" }, { label: "Provider", value: "MedaClinic Group" }] },
  { id: "rq-4", formType: "Travel request", title: "Travel — Matchday 16 away", submittedBy: "Sofia Rocha", department: "Operations", createdAt: d(-3), dueDate: d(8), priority: "high", assignedOwner: "TraveLogic", status: "in_progress", fields: [{ label: "Date", value: "Saturday" }, { label: "Mode", value: "Charter" }, { label: "Party size", value: "32" }] },
  { id: "rq-5", formType: "Expense / payment", title: "Agent commission — Lucas Moreira deal", submittedBy: "Carlos Mendes", department: "Finance", createdAt: d(-4), priority: "medium", assignedOwner: "Carlos Mendes", status: "waiting", fields: [{ label: "Amount", value: "Restricted" }, { label: "Counterparty", value: "Estrela Sports Agency" }] },
  { id: "rq-6", formType: "Compliance evidence", title: "Submit safeguarding attestation", submittedBy: "Sofia Rocha", department: "Compliance", createdAt: d(-2), dueDate: d(4), priority: "urgent", assignedOwner: "Sofia Rocha", status: "in_progress", fields: [{ label: "Requirement", value: "Federation license" }, { label: "Evidence", value: "Pending" }] },
  { id: "rq-7", formType: "Sponsor activation", title: "Matchday hospitality — Nordic Performance", submittedBy: "Christoph Freund", department: "Commercial", createdAt: d(-1), dueDate: d(7), priority: "medium", assignedOwner: "Sofia Rocha", status: "submitted", fields: [{ label: "Activation", value: "Hospitality + content" }, { label: "Guest count", value: "10" }] },
  { id: "rq-8", formType: "Data correction", title: "Player nationality update", submittedBy: "Christoph Freund", department: "Data Stewardship", createdAt: d(-5), priority: "low", assignedOwner: "Carlos Mendes", status: "completed", fields: [{ label: "Player", value: "Player E" }, { label: "Field", value: "Nationality" }, { label: "Requires audit", value: "Yes" }] },
];

// ---------- Risks ----------
export const risks: Risk[] = [
  { id: "rk-1", title: "Squad depth at centre-back", category: "sporting", description: "Only 2 senior CBs; injury risk would compromise system.", owner: "Christoph Freund", likelihood: 4, impact: 4, mitigation: "Pursue inbound CB target; recall U21 cover.", linkedRecords: [{ type: "deal", id: "d-2", label: "CB target" }], status: "monitoring", reviewDate: d(14) },
  { id: "rk-2", title: "Federation licensing delay", category: "compliance", description: "Outstanding evidence may delay submission.", owner: "Sofia Rocha", likelihood: 3, impact: 5, mitigation: "Daily standup until submission; escalation path to GM.", linkedRecords: [{ type: "compliance", id: "c-1", label: "Federation license" }], status: "open", reviewDate: d(6) },
  { id: "rk-3", title: "Sponsor renewal risk — title partner", category: "stakeholder", description: "Renewal subject to finance committee terms.", owner: "Christoph Freund", likelihood: 2, impact: 4, mitigation: "Senior relationship management; activation showcase.", linkedRecords: [{ type: "sponsor", id: "so-1", label: "Nordic Performance" }], status: "monitoring", reviewDate: d(21) },
  { id: "rk-4", title: "Pitch maintenance — winter schedule", category: "facility", description: "Heavy fixture load on main pitch.", owner: "Sofia Rocha", likelihood: 3, impact: 3, mitigation: "Rotate to TG2 for selected sessions.", linkedRecords: [], status: "monitoring", reviewDate: d(30) },
  { id: "rk-5", title: "Minor data — guardian consent gaps", category: "safeguarding", description: "2 minors with unsigned consent.", owner: "Nuno Pereira", likelihood: 4, impact: 5, mitigation: "Immediate parent outreach; suspend training participation until signed.", linkedRecords: [], status: "open", reviewDate: d(3) },
  { id: "rk-6", title: "Currency exposure on incoming deals", category: "finance", description: "GBP/EUR fluctuation on add-ons.", owner: "Carlos Mendes", likelihood: 3, impact: 3, mitigation: "Hedge above €5m equivalent.", linkedRecords: [{ type: "finance", id: "fr-3", label: "Transfer fees" }], status: "monitoring", reviewDate: d(45) },
  { id: "rk-7", title: "Concentration of medical referrals to one provider", category: "operational", description: "Service single-point dependency on MedaClinic.", owner: "Ana Silva", likelihood: 2, impact: 3, mitigation: "Onboard secondary provider for imaging.", linkedRecords: [{ type: "stakeholder", id: "so-4", label: "MedaClinic Group" }], status: "monitoring", reviewDate: d(60) },
  { id: "rk-8", title: "Data privacy — minor records access", category: "data_privacy", description: "Need to tighten role-based view of safeguarding data.", owner: "Sofia Rocha", likelihood: 2, impact: 5, mitigation: "Audit current access; restrict to safeguarding role.", linkedRecords: [], status: "open", reviewDate: d(10) },
];

// ---------- Data quality rules + issues ----------
export const qualityRules: QualityRule[] = [
  { id: "qr-1", entity: "Player", rule: "Has DOB, nationality, position, team, status, emergency contact", severity: "high", description: "Core identity & roster data must be complete." },
  { id: "qr-2", entity: "Player (minor)", rule: "Has guardian + signed consent", severity: "critical", description: "Safeguarding non-negotiable." },
  { id: "qr-3", entity: "Player (active)", rule: "Has registration status", severity: "high", description: "Required to be eligible for fixtures." },
  { id: "qr-4", entity: "Contract", rule: "Has start, end, status, person, linked document", severity: "high", description: "Contracts must have evidence attached." },
  { id: "qr-5", entity: "Transfer deal", rule: "Has owner, status, approval evidence", severity: "high", description: "Auditable approval chain required." },
  { id: "qr-6", entity: "Medical injury", rule: "Has player, status, start date, clinician, availability impact", severity: "high", description: "RTP cannot be tracked without these." },
  { id: "qr-7", entity: "Document", rule: "Has owner, type, confidentiality, expiry where applicable", severity: "medium", description: "Document governance baseline." },
  { id: "qr-8", entity: "Compliance item", rule: "Has owner, due date, category, status, evidence requirement", severity: "high", description: "Required for audit." },
  { id: "qr-9", entity: "Facility booking", rule: "Has facility, owner, time, purpose, team/department", severity: "low", description: "Used for conflict detection." },
];

export const qualityIssues: QualityIssue[] = [
  { id: "qi-1", ruleId: "qr-1", entity: "Player", recordLabel: "Player E — missing emergency contact", severity: "high", owner: "Sofia Rocha", suggestedFix: "Collect next-of-kin record", status: "open", detectedAt: d(-3), recordRef: { type: "player", id: "p-5", label: "Player E" } },
  { id: "qi-2", ruleId: "qr-2", entity: "Player (minor)", recordLabel: "Minor M-2 — unsigned guardian consent", severity: "critical", owner: "Nuno Pereira", suggestedFix: "Parent outreach; suspend training until signed", status: "open", detectedAt: d(-2) },
  { id: "qi-3", ruleId: "qr-4", entity: "Contract", recordLabel: "Contract CT-7 — document not attached", severity: "high", owner: "Carlos Mendes", suggestedFix: "Upload signed PDF", status: "open", detectedAt: d(-4) },
  { id: "qi-4", ruleId: "qr-5", entity: "Transfer deal", recordLabel: "Deal D-2 — missing finance approval", severity: "high", owner: "Carlos Mendes", suggestedFix: "Request approval from Finance Officer", status: "reviewed", detectedAt: d(-1) },
  { id: "qi-5", ruleId: "qr-7", entity: "Document", recordLabel: "Sponsor agreement — expiring in 60 days", severity: "medium", owner: "Christoph Freund", suggestedFix: "Initiate renewal workflow", status: "open", detectedAt: d(-1) },
  { id: "qi-6", ruleId: "qr-7", entity: "Document", recordLabel: "Facility certificate — expiring in 45 days", severity: "medium", owner: "Sofia Rocha", suggestedFix: "Schedule inspection & renewal", status: "open", detectedAt: d(-2) },
  { id: "qi-7", ruleId: "qr-1", entity: "Stakeholder contact", recordLabel: "Duplicate contact — Tomás Vieira (Banco Atlântico)", severity: "low", owner: "Christoph Freund", suggestedFix: "Merge duplicate records", status: "open", detectedAt: d(-2) },
  { id: "qi-8", ruleId: "qr-6", entity: "Medical injury", recordLabel: "Medical record MED-4 — missing follow-up date", severity: "medium", owner: "Ana Silva", suggestedFix: "Set reassessment date", status: "open", detectedAt: d(-1) },
  { id: "qi-9", ruleId: "qr-8", entity: "Compliance item", recordLabel: "Safeguarding attestation — evidence missing", severity: "high", owner: "Sofia Rocha", suggestedFix: "Upload signed attestation", status: "open", detectedAt: d(-2) },
  { id: "qi-10", ruleId: "qr-3", entity: "Player", recordLabel: "Player F — registration status missing", severity: "high", owner: "Sofia Rocha", suggestedFix: "Verify with federation", status: "open", detectedAt: d(-3) },
];

// ---------- Custom fields ----------
export const customFields: CustomField[] = [
  { id: "cf-1", entity: "Player", name: "Homegrown status", type: "select", required: false, visibleToRoles: ["Sporting Director", "Head Coach", "Operations"], example: "Yes / No / Partial" },
  { id: "cf-2", entity: "Player", name: "National team eligibility", type: "text", required: false, visibleToRoles: ["Sporting Director", "Scout"], example: "Eligible: Portugal, Brazil" },
  { id: "cf-3", entity: "Player", name: "Scholarship status", type: "select", required: false, visibleToRoles: ["Academy Director", "Sporting Director"] },
  { id: "cf-4", entity: "Player", name: "Internal potential grade", type: "rating", required: false, visibleToRoles: ["Sporting Director", "Head Coach"] },
  { id: "cf-5", entity: "Transfer target", name: "Budget fit", type: "rating", required: false, visibleToRoles: ["Sporting Director", "Finance"] },
  { id: "cf-6", entity: "Transfer target", name: "Style fit", type: "rating", required: false, visibleToRoles: ["Sporting Director", "Head Coach"] },
  { id: "cf-7", entity: "Transfer target", name: "Character risk", type: "select", required: false, visibleToRoles: ["Sporting Director", "Scout"] },
  { id: "cf-8", entity: "Transfer target", name: "Agent relationship strength", type: "select", required: false, visibleToRoles: ["Sporting Director"] },
  { id: "cf-9", entity: "Sponsor", name: "Partnership tier", type: "select", required: true, visibleToRoles: ["Sporting Director", "Finance", "Commercial"] },
  { id: "cf-10", entity: "Sponsor", name: "Renewal probability", type: "percentage", required: false, visibleToRoles: ["Sporting Director", "Finance"] },
  { id: "cf-11", entity: "Sponsor", name: "Activation priority", type: "select", required: false, visibleToRoles: ["Commercial"] },
  { id: "cf-12", entity: "Facility", name: "Inspection frequency", type: "select", required: false, visibleToRoles: ["Operations"] },
  { id: "cf-13", entity: "Facility", name: "Surface type", type: "text", required: false, visibleToRoles: ["Operations"] },
  { id: "cf-14", entity: "Facility", name: "Maintenance vendor", type: "record_ref", required: false, visibleToRoles: ["Operations"] },
  { id: "cf-15", entity: "Compliance item", name: "Governing body reference", type: "text", required: false, visibleToRoles: ["Compliance"] },
  { id: "cf-16", entity: "Compliance item", name: "Evidence owner", type: "person_ref", required: true, visibleToRoles: ["Compliance"] },
  { id: "cf-17", entity: "Compliance item", name: "External submission ID", type: "text", required: false, visibleToRoles: ["Compliance"] },
];

// ---------- Snapshots ----------
export const snapshots: Snapshot[] = [
  { id: "sn-1", title: "First Team Squad — 2025/26 opening day", scope: "Squad", season: "2025/26", capturedAt: "2025-08-08", capturedBy: "Sofia Rocha", summary: "25 senior players registered, 4 academy players co-registered.", recordCount: 29 },
  { id: "sn-2", title: "Summer 2025 transfer window — final state", scope: "Transfer window", season: "2025/26", capturedAt: "2025-09-02", capturedBy: "Christoph Freund", summary: "3 incoming (1 free, 2 fee), 2 outgoing, 1 loan out.", recordCount: 6 },
  { id: "sn-3", title: "Contract exposure as of Dec 31", scope: "Contracts", season: "2025/26", capturedAt: "2025-12-31", capturedBy: "Carlos Mendes", summary: "9 contracts expire within 18 months; weighted wage bill stable.", recordCount: 28 },
  { id: "sn-4", title: "End-of-season injury summary 2024/25", scope: "Performance", season: "2024/25", capturedAt: "2025-06-30", capturedBy: "Ana Silva", summary: "Injury days down 14% YoY; soft-tissue cluster in Q3.", recordCount: 41 },
  { id: "sn-5", title: "Academy promotion decisions 2024/25", scope: "Decisions", season: "2024/25", capturedAt: "2025-06-15", capturedBy: "Nuno Pereira", summary: "3 academy promotions to U21, 1 to First Team training.", recordCount: 4 },
  { id: "sn-6", title: "Board pack — April 2026", scope: "Board pack", season: "2025/26", capturedAt: d(-20), capturedBy: "Christoph Freund", summary: "Quarterly board pack covering sporting, transfers, finance, risk.", recordCount: 1 },
];

// ---------- Communication log ----------
export const communicationLogs: CommunicationLog[] = [
  { id: "cl-1", date: d(-1), channel: "phone", subject: "Adebayo intermediary call", summary: "Confirmed agent of record; willingness to negotiate.", participants: ["Christoph Freund", "Bruno Faria"], related: { type: "deal", id: "d-1", label: "Adebayo deal" }, confidentiality: "confidential", owner: "Christoph Freund" },
  { id: "cl-2", date: d(-2), channel: "meeting", subject: "Nordic Performance renewal terms", summary: "Initial terms exchanged; awaiting written response.", participants: ["Christoph Freund", "Elin Berg"], related: { type: "sponsor", id: "so-1", label: "Nordic Performance" }, confidentiality: "financial_restricted", owner: "Christoph Freund" },
  { id: "cl-3", date: d(-3), channel: "email", subject: "Federation registration clarification", summary: "Federation confirmed deadlines and required formats.", participants: ["Sofia Rocha", "Henrique Lobo"], related: { type: "compliance", id: "c-1", label: "Federation license" }, confidentiality: "internal", owner: "Sofia Rocha" },
  { id: "cl-4", date: d(-4), channel: "video", subject: "MedaClinic referral pipeline review", summary: "Aligned imaging slots for next month; backup provider discussion.", participants: ["Ana Silva", "Dr. Ricardo Pinto"], related: { type: "stakeholder", id: "so-4", label: "MedaClinic" }, confidentiality: "medical_restricted", owner: "Ana Silva" },
  { id: "cl-5", date: d(-5), channel: "in_person", subject: "Guardian meeting — minor M-2", summary: "Discussed consent paperwork and schooling logistics.", participants: ["Nuno Pereira", "Parent"], confidentiality: "minor_restricted", owner: "Nuno Pereira" },
  { id: "cl-6", date: d(-2), channel: "phone", subject: "Pitch maintenance issue — TG1", summary: "Vendor scheduled repair for Saturday morning.", participants: ["Sofia Rocha", "GreenPitch"], related: { type: "facility", id: "f-1", label: "Training Ground 1" }, confidentiality: "internal", owner: "Sofia Rocha" },
];

// ---------- Partner clubs ----------
export const partnerClubs: PartnerClub[] = [
  { id: "pc-1", name: "Olímpico de Setúbal", country: "Portugal", level: "Segunda Liga", relationshipType: "loan_partner", primaryContact: "Director Sporting", notes: "Two senior players on loan." },
  { id: "pc-2", name: "Academia da Costa", country: "Portugal", level: "Youth academy", relationshipType: "academy_partner", primaryContact: "Academy Director", notes: "Feeder relationship for U15/U17." },
];

// ---------- Data Core entity catalog ----------
export type EntityGroup = {
  id: string;
  title: string;
  description: string;
  entities: { name: string; key: string; count: number }[];
};

export const entityCatalog: EntityGroup[] = [
  { id: "sporting", title: "Sporting data", description: "Squads, matches, training, performance.", entities: [
    { name: "Teams", key: "teams", count: 7 }, { name: "Matches", key: "matches", count: 40 },
    { name: "Training sessions", key: "trainings", count: 24 }, { name: "Competitions", key: "competitions", count: 10 },
  ]},
  { id: "people", title: "People data", description: "Players, staff, agents, guardians, contacts.", entities: [
    { name: "Players", key: "players", count: 48 }, { name: "Staff", key: "staff", count: 11 },
    { name: "Guardians", key: "guardians", count: 4 }, { name: "Stakeholder contacts", key: "contacts", count: 8 },
  ]},
  { id: "performance", title: "Performance data", description: "Match stats, training load, GPS placeholders.", entities: [
    { name: "Performance records", key: "performance", count: 320 }, { name: "Training load", key: "load", count: 168 },
  ]},
  { id: "medical", title: "Medical data", description: "Injuries, rehabs, return-to-play. Restricted.", entities: [
    { name: "Medical records", key: "medical", count: 9 }, { name: "RTP protocols", key: "rtp", count: 3 },
  ]},
  { id: "legal", title: "Contract & legal data", description: "Contracts, clauses, addenda.", entities: [
    { name: "Contracts", key: "contracts", count: 28 }, { name: "Clauses", key: "clauses", count: 56 },
  ]},
  { id: "transfers", title: "Transfer & recruitment data", description: "Targets, reports, deals, agents.", entities: [
    { name: "Targets", key: "targets", count: 12 }, { name: "Scouting reports", key: "reports", count: 21 },
    { name: "Deals", key: "deals", count: 6 }, { name: "Agents", key: "agents", count: 2 },
  ]},
  { id: "finance", title: "Finance data", description: "Budgets, actuals, payables/receivables.", entities: [
    { name: "Finance records", key: "finance", count: 8 }, { name: "Payment schedules", key: "schedules", count: 14 },
  ]},
  { id: "operations", title: "Operations & facility data", description: "Facilities, bookings, inventory, travel.", entities: [
    { name: "Facilities", key: "facilities", count: 6 }, { name: "Bookings", key: "bookings", count: 18 },
    { name: "Inventory", key: "inventory", count: 6 },
  ]},
  { id: "compliance", title: "Compliance data", description: "Requirements, evidence, deadlines.", entities: [
    { name: "Compliance items", key: "compliance", count: 8 },
  ]},
  { id: "stakeholders", title: "Stakeholder data", description: "Sponsors, partners, vendors, federations.", entities: [
    { name: "Organizations", key: "organizations", count: 17 }, { name: "Contacts", key: "contacts2", count: 8 },
    { name: "Partner clubs", key: "partners", count: 2 },
  ]},
  { id: "knowledge", title: "Knowledge & meeting data", description: "Meetings, transcripts, decisions, action items.", entities: [
    { name: "Meetings", key: "meetings", count: 7 }, { name: "Decisions", key: "decisions", count: 7 },
    { name: "Action items", key: "actions", count: 8 }, { name: "Communications", key: "comms", count: 6 },
  ]},
  { id: "system", title: "System & governance", description: "Users, roles, permissions, audit, snapshots.", entities: [
    { name: "Users", key: "users", count: 11 }, { name: "Roles", key: "roles", count: 15 },
    { name: "Audit events", key: "audit", count: 6 }, { name: "Snapshots", key: "snapshots", count: 6 },
  ]},
];

// ---------- Onboarding / migration checklist ----------
export const onboardingChecklist = [
  { label: "Club profile configured", done: true },
  { label: "Seasons created", done: true },
  { label: "Teams created", done: true },
  { label: "Users invited", done: true },
  { label: "Roles assigned", done: true },
  { label: "Players imported", done: true },
  { label: "Staff imported", done: true },
  { label: "Contracts uploaded", done: false },
  { label: "Documents classified", done: false },
  { label: "Medical permissions configured", done: true },
  { label: "Transfer workflows configured", done: true },
  { label: "Compliance templates configured", done: true },
  { label: "Finance categories configured", done: true },
  { label: "Facilities created", done: true },
  { label: "Stakeholders imported", done: false },
  { label: "Reports validated", done: false },
  { label: "Data quality review completed", done: false },
];

// ---------- Data health helpers ----------
export function dataHealthScore() {
  const total = qualityRules.length * 10;
  const penalty = qualityIssues.reduce((a, i) => {
    if (i.status !== "open") return a;
    return a + ({ low: 1, medium: 2, high: 4, critical: 6 } as const)[i.severity];
  }, 0);
  const raw = Math.max(0, total - penalty) / total;
  return Math.round(raw * 100);
}

// ---------- Saved searches (Ask FC Bayern OS-ready) ----------
export const savedSearches = [
  "Contracts expiring in 90 days",
  "Players without emergency contacts",
  "Active transfer deals missing approval",
  "Open medical return-to-play items",
  "Overdue compliance evidence",
  "Sponsors up for renewal",
  "Unresolved meeting action items",
  "Documents expiring soon",
  "Facilities with open maintenance",
  "Scouting targets rated priority",
];
