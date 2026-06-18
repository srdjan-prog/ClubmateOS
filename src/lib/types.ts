export type ID = string;

export type Role =
  | "system_admin" | "general_manager" | "sporting_director" | "head_coach"
  | "assistant_coach" | "analyst" | "scout" | "medical_doctor" | "physio"
  | "academy_director" | "finance" | "operations" | "board" | "player" | "guardian";

export type PlayerStatus = "active" | "injured" | "suspended" | "loaned_out" | "trialist" | "academy" | "departed" | "retired";
export type Availability = "available" | "limited" | "doubtful" | "unavailable" | "return_to_play" | "suspended" | "personal_leave";
export type ContractStatus = "draft" | "active" | "expiring" | "expired" | "terminated" | "renewed" | "archived";
export type DealStatus = "idea" | "scouted" | "shortlisted" | "approved_target" | "contact_made" | "negotiation" | "medical" | "documents_pending" | "submitted" | "agreed" | "completed" | "collapsed" | "archived";
export type TaskStatus = "todo" | "in_progress" | "blocked" | "done" | "cancelled";
export type ComplianceStatus = "not_started" | "in_progress" | "evidence_needed" | "submitted" | "approved" | "rejected" | "expired";
export type MatchStatus = "scheduled" | "postponed" | "live" | "completed" | "cancelled";

export interface Player {
  id: ID; firstName: string; lastName: string; dob: string; nationality: string;
  teamId: ID; squadNumber: number; position: string; secondaryPositions?: string[];
  foot: "L" | "R" | "Both"; height: number; weight: number;
  status: PlayerStatus; availability: Availability;
  registrationStatus: "registered" | "pending" | "expired" | "ineligible" | "not_required" | "unknown";
  contractEnd: string; marketValue: number; agentId?: ID; guardianId?: ID;
  isMinor?: boolean; tags: string[]; notes?: string;
  appearances: number; goals: number; assists: number; minutes: number;
}

export interface Team {
  id: ID; name: string; sport: string; ageGroup: string; category: string;
  level: string; seasonId: ID; headCoachId?: ID; status: "active" | "archived";
}

export interface Staff {
  id: ID; firstName: string; lastName: string; department: string; role: string;
  license?: string; assignedTeamIds: ID[]; contractEnd: string; status: "active" | "on_leave" | "archived";
  email: string; phone?: string; reportsTo?: ID;
}

export interface Match {
  id: ID; teamId: ID; competition: string; opponent: string;
  venue: "home" | "away" | "neutral"; location: string;
  kickoff: string; status: MatchStatus;
  scoreHome?: number; scoreAway?: number; report?: string;
}

export interface Training {
  id: ID; teamId: ID; date: string; location: string;
  type: string; objective: string; staffIds: ID[]; attendees: number; absences: number; rpe?: number; notes?: string;
}

export interface MedicalRecord {
  id: ID; playerId: ID; condition: string; bodyArea: string;
  startDate: string; expectedReturn?: string; actualReturn?: string;
  status: "open" | "monitoring" | "rehab" | "return_to_play" | "cleared" | "closed";
  clinician: string; notes: string; visibility: "medical_only" | "staff" | "all";
}

export interface ScoutingReport {
  id: ID; targetId: ID; scout: string; date: string; context: string;
  position: string; rating: number; strengths: string; weaknesses: string;
  recommendation: "reject" | "monitor" | "shortlist" | "priority" | "sign";
  confidence: "low" | "medium" | "high";
}

export interface TransferTarget {
  id: ID; name: string; currentClub: string; position: string; age: number;
  nationality: string; contractEnd: string; priority: "low" | "medium" | "high";
  rating: number; status: "longlist" | "monitor" | "shortlist" | "approved" | "contacted" | "negotiating" | "converted" | "rejected";
  estimatedCost: number; owner: string;
}

export interface TransferDeal {
  id: ID; type: "incoming" | "outgoing" | "loan_in" | "loan_out" | "renewal" | "trial" | "free_agent" | "release";
  playerName: string; sellingClub: string; buyingClub: string; agent?: string;
  windowId: ID; status: DealStatus; fixedFee: number; addOns: number;
  sellOn?: number; deadline: string; owner: string;
  checklist: { label: string; done: boolean }[];
  approvals: { role: string; status: "pending" | "approved" | "rejected"; by?: string }[];
}

export interface Contract {
  id: ID; personId: ID; personName: string; personType: "player" | "staff";
  type: string; start: string; end: string; status: ContractStatus;
  baseCompensation: number; bonuses?: string; clauses?: string;
}

export interface DocumentItem {
  id: ID; title: string; type: string; ownerType: string; ownerId?: ID;
  version: number; status: "draft" | "active" | "expired" | "archived";
  expiry?: string; confidentiality: "public" | "internal" | "restricted" | "confidential";
  tags: string[]; uploadedBy: string; createdAt: string;
}

export interface TaskItem {
  id: ID; title: string; description?: string; assignee: string;
  relatedType?: string; relatedId?: ID; dueDate: string;
  priority: "low" | "medium" | "high" | "urgent"; status: TaskStatus;
}

export interface ComplianceItem {
  id: ID; category: string; requirement: string; owner: string;
  dueDate: string; status: ComplianceStatus; risk: "low" | "medium" | "high"; notes?: string;
}

export interface Facility {
  id: ID; name: string; type: string; location: string; capacity: number;
  status: "operational" | "maintenance" | "closed";
}

export interface FacilityBooking {
  id: ID; facilityId: ID; teamOrDept: string; start: string; end: string;
  purpose: string; owner: string; status: "confirmed" | "pending" | "conflict";
}

export interface FinanceRecord {
  id: ID; category: string; dept: string; season: string;
  amount: number; type: "budget" | "actual" | "forecast" | "payable" | "receivable";
  status: "planned" | "due" | "paid" | "overdue" | "approved" | "pending"; dueDate: string;
}

export interface ActivityEvent {
  id: ID; timestamp: string; actor: string; action: string;
  recordType: string; recordId?: ID; summary: string;
}

export interface Notification {
  id: ID; type: string; title: string; message: string;
  recordType?: string; recordId?: ID; read: boolean; createdAt: string;
}

export interface Season { id: ID; name: string; start: string; end: string; status: "planned" | "active" | "completed" | "archived"; }
export interface RegistrationWindow { id: ID; name: string; country: string; opens: string; closes: string; }
export interface DevelopmentPlan { id: ID; playerId: ID; goal: string; status: string; reviewDate: string; }
export interface InventoryItem { id: ID; name: string; category: string; quantity: number; location: string; reorderAt: number; }
export interface Guardian { id: ID; firstName: string; lastName: string; playerId: ID; relationship: string; phone: string; email: string; consentSigned: boolean; }
