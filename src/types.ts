export type UserRole = 'Admin' | 'Designer' | 'Project Manager' | 'Client' | 'Carpenter/Producer';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  permissions: string[];
}

export type ProjectCategory = 'Interior Studio' | 'Architecture' | 'Interior Production' | 'Building Construction';

export type TaskStatus = 'Todo' | 'In Progress' | 'In Review' | 'Done';

export interface ProjectTask {
  id: string;
  projectId: string;
  title: string;
  description: string;
  assignedTo: string; // User email or display name
  assignedToRole?: UserRole;
  status: TaskStatus;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
  syncedToGoogleTasks?: boolean;
  googleTaskId?: string;
  progress?: number; // 0 to 100 completion percentage
  durationDays?: number; // task duration for analytics
}

export interface ProgressPhase {
  id: string;
  name: string;
  description: string;
  weight: number; // percentage of project total
  progress: number; // 0 to 100
  status: 'Pending' | 'Ongoing' | 'Completed';
  lastUpdated: string;
  updatedBy: string;
  notes?: string;
}

export interface Project {
  id: string;
  name: string;
  clientName: string;
  clientEmail: string;
  category: ProjectCategory;
  startDate: string;
  targetEndDate: string;
  totalBudget: number;
  spentBudget: number;
  status: 'Planning' | 'Active' | 'On Hold' | 'Completed';
  phases: ProgressPhase[];
  coverImage?: string;
}

export interface WorkTicket {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  description: string;
  createdBy: string;
  creatorEmail: string;
  assignedTo?: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  createdAt: string;
  category: 'Design Revision' | 'Construction Issue' | 'Budget Query' | 'Material Delay' | 'Other';
}

export interface WeeklyKPI {
  weekStarting: string;
  tasksCompleted: number;
  tasksTarget: number;
  activeProjects: number;
  budgetAdherence: number; // percentage
  clientSatisfaction: number; // 1-10
  ticketsResolved: number;
  ticketsTotal: number;
  teamPerformanceScore: number; // 1-100
}

export interface WorkspaceNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  type: 'task' | 'ticket' | 'project' | 'system';
  read: boolean;
}

export interface CollaborationMessage {
  id: string;
  senderEmail: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  timestamp: string;
  projectId?: string;
}

// Logistics & Warehouse Inventory models
export interface Warehouse {
  id: string;
  name: string;
  address: string;
  manager: string;
}

export type MaterialCategory = 'Woodwork' | 'Metalwork' | 'Finishing' | 'Electrical' | 'Fasteners';

export interface MaterialItem {
  id: string;
  name: string;
  sku: string;
  category: MaterialCategory;
  quantity: number;
  unit: string;
  warehouseId: string;
  lowStockThreshold: number;
}

export type ToolCondition = 'Excellent' | 'Good' | 'Needs Maintenance' | 'Broken';
export type ToolStatus = 'Available' | 'Assigned' | 'In Repairs';

export interface ToolItem {
  id: string;
  name: string;
  serialNumber: string;
  condition: ToolCondition;
  status: ToolStatus;
  warehouseId: string;
  assignedToUser?: string;
}

export type InventoryLogType = 'Stock In' | 'Stock Out' | 'Transfer' | 'Condition Update';

export interface InventoryLog {
  id: string;
  itemId: string;
  itemType: 'material' | 'tool';
  itemName: string;
  type: InventoryLogType;
  quantity: number;
  fromWarehouseId?: string;
  toWarehouseId?: string;
  recordedBy: string;
  timestamp: string;
  notes?: string;
}

export type BastStatus = 'Draft' | 'Signed By PM' | 'Fully Approved';

export interface BastDocument {
  id: string;
  documentNumber: string;
  projectId: string;
  projectName: string;
  handoverDate: string;
  firstPartyName: string;
  firstPartyRole: string;
  secondPartyName: string;
  secondPartyRole: string;
  scopeOfWorkHandover: string;
  status: BastStatus;
  signatureFirstParty?: string;
  signatureSecondParty?: string;
  notes?: string;
}

// Project Accounting & RAB/AHS models
export type FinancialCategory = 
  | 'Down-payment (DP)' 
  | 'Progress Payment' 
  | 'Material Sourcing' 
  | 'Labor Wages' 
  | 'Subcontractor Fee' 
  | 'Equipment Rental' 
  | 'Tax/Administrative';

export interface FinancialTransaction {
  id: string;
  projectId: string;
  projectName: string;
  type: 'Income' | 'Expense';
  amount: number;
  category: FinancialCategory;
  date: string;
  referenceInvoice: string;
  description: string;
  recordedBy: string;
}

export type RabCategory = 
  | 'Preparations & Demolition' 
  | 'Woodwork Fabrication' 
  | 'Finishing Works' 
  | 'Electrical & MEP' 
  | 'Site Finishing & Handover';

export interface RabItem {
  id: string;
  projectId: string;
  category: RabCategory;
  itemName: string;
  volume: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  ahsAnalysisId?: string;
}

export type AhsComponentType = 'Material' | 'Labor' | 'Equipment';

export interface AhsComponent {
  type: AhsComponentType;
  name: string;
  coefficient: number;
  price: number;
  total: number;
}

export interface AhsAnalysis {
  id: string;
  workName: string;
  unitOutput: string;
  components: AhsComponent[];
  overheadPercentage: number;
  totalUnitPrice: number;
}

