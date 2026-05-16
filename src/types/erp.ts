export type RoleKey = "admin" | "sales" | "operations" | "supervisor" | "service_team";

export type PermissionKey =
  | "dashboard.read"
  | "sales.read"
  | "sales.write"
  | "sales.confirm_order"
  | "operations.read"
  | "operations.write"
  | "visits.read"
  | "visits.write"
  | "service.read"
  | "service.write"
  | "archive.read"
  | "archive.write"
  | "notifications.read"
  | "team.manage"
  | "files.write";

export type InquiryStage =
  | "new_inquiry"
  | "drawing_stage"
  | "quotation_stage"
  | "order_confirmed"
  | "lost"
  | "archived";

export type WorkflowStepStatus = "pending" | "in_progress" | "completed" | "blocked" | "skipped";
export type ServiceUrgency = "normal" | "urgent" | "emergency";
export type ServiceStatus = "open" | "assigned" | "in_progress" | "resolved" | "closed";
export type VisitType = "planned" | "unplanned";
export type QuotationStatus = "draft" | "sent" | "approved" | "rejected" | "expired";

export type CurrentUser = {
  id: string;
  email?: string;
  fullName: string;
  roles: RoleKey[];
  permissions: PermissionKey[];
  isActive: boolean;
};

export type DashboardSummary = {
  activeProjects: number;
  openInquiries: number;
  overdueCommitments: number;
  serviceDue: number;
};

export type InquiryListItem = {
  id: string;
  clientName: string;
  phone: string | null;
  location: string | null;
  productInterest: string | null;
  source: string | null;
  stage: InquiryStage;
  commitmentDate: string | null;
  createdAt: string;
};

export type ProjectListItem = {
  id: string;
  orderCode: string;
  clientName: string;
  status: "active" | "closed" | "archived";
  supervisorName: string | null;
  completedSteps: number;
  totalSteps: number;
  serviceDueAt: string | null;
};

export type WorkflowStepItem = {
  id: string;
  name: string;
  key: string;
  sortOrder: number;
  status: WorkflowStepStatus;
  notes: string | null;
  completedAt: string | null;
  dueDate: string | null;
  isRequired: boolean;
  blockedReason: string | null;
  assignedToName: string | null;
};

export type ActivityItem = {
  id: string;
  action: string;
  description: string;
  createdAt: string;
  actorName: string | null;
};

export type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  linkHref: string | null;
  isRead: boolean;
  createdAt: string;
};

export type FileOwnerType = "inquiry" | "project" | "site_visit" | "service_request" | "service_visit";

export type FileItem = {
  id: string;
  fileName: string;
  mimeType: string | null;
  sizeBytes: number | null;
  signedUrl: string | null;
  createdAt: string;
  label: string | null;
  uploadedByName: string | null;
};

export type FollowupItem = {
  id: string;
  type: string;
  notes: string;
  dueAt: string | null;
  completedAt: string | null;
  createdAt: string;
  actorName: string | null;
};

export type UserOption = {
  id: string;
  fullName: string;
  roles: string[];
};

export type InquiryDetail = InquiryListItem & {
  notes: string | null;
  architectName: string | null;
  pmcName: string | null;
  quotationStatus: string | null;
};

export type QuotationItem = {
  id: string;
  inquiryId: string;
  quotationNumber: string;
  revision: number;
  amount: number | null;
  status: QuotationStatus;
  sentAt: string | null;
  approvedAt: string | null;
  notes: string | null;
  createdAt: string;
};

export type ServiceVisitItem = {
  id: string;
  assignedToName: string | null;
  scheduledDate: string;
  notes: string | null;
  completedAt: string | null;
  createdAt: string;
};
