// User & Authentication Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'estimator' | 'project_manager' | 'contractor';
  avatar?: string;
  company?: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

// Project Types
export interface Project {
  id: string;
  name: string;
  description?: string;
  client: string;
  location: string;
  status: 'draft' | 'active' | 'on_hold' | 'completed' | 'cancelled';
  startDate: string;
  endDate?: string;
  totalEstimate: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Blueprint/Plan Types
export interface Blueprint {
  id: string;
  projectId: string;
  name: string;
  fileUrl: string;
  fileType: 'pdf' | 'dwg' | 'png' | 'jpg';
  fileSize: number;
  pages: number;
  width: number;
  height: number;
  scale?: number;
  uploadedBy: string;
  uploadedAt: string;
}

// Measurement Types
export interface Measurement {
  id: string;
  blueprintId: string;
  type: 'area' | 'perimeter' | 'linear' | 'count' | 'volume';
  geometry: {
    type: 'polygon' | 'line' | 'point' | 'rectangle' | 'circle';
    coordinates: number[][];
  };
  value: number;
  unit: string;
  label: string;
  color: string;
  assemblyId?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}

// Assembly Types (Material Collections)
export interface Assembly {
  id: string;
  name: string;
  category: string;
  description?: string;
  items: AssemblyItem[];
  totalCostPerUnit: number;
  unit: string;
  isTemplate: boolean;
  createdBy: string;
  createdAt: string;
}

export interface AssemblyItem {
  id: string;
  materialName: string;
  quantity: number;
  unit: string;
  unitCost: number;
  totalCost: number;
  supplier?: string;
  notes?: string;
}

// Estimation Types
export interface Estimate {
  id: string;
  projectId: string;
  version: number;
  name: string;
  status: 'draft' | 'under_review' | 'approved' | 'rejected';
  items: EstimateItem[];
  subtotal: number;
  overhead: number;
  profit: number;
  total: number;
  notes?: string;
  createdBy: string;
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
}

export interface EstimateItem {
  id: string;
  category: string;
  description: string;
  quantity: number;
  unit: string;
  unitCost: number;
  totalCost: number;
  assemblyId?: string;
  measurementId?: string;
  notes?: string;
}

// Collaboration Types
export interface Session {
  id: string;
  projectId: string;
  blueprintId?: string;
  name: string;
  type: 'review' | 'estimate' | 'general';
  status: 'active' | 'paused' | 'completed';
  participants: SessionParticipant[];
  startedAt: string;
  endedAt?: string;
  startedBy: string;
}

export interface SessionParticipant {
  userId: string;
  userName: string;
  role: string;
  joinedAt: string;
  isActive: boolean;
  cursorPosition?: { x: number; y: number };
}

export interface Markup {
  id: string;
  sessionId: string;
  blueprintId: string;
  type: 'comment' | 'arrow' | 'highlight' | 'text' | 'stamp';
  geometry: {
    x: number;
    y: number;
    width?: number;
    height?: number;
    points?: number[];
  };
  content: string;
  color: string;
  createdBy: string;
  createdAt: string;
  resolved: boolean;
  resolvedBy?: string;
  resolvedAt?: string;
}

export interface Comment {
  id: string;
  markupId?: string;
  blueprintId?: string;
  content: string;
  createdBy: string;
  createdAt: string;
  replies: Comment[];
}

// Change Order Types
export interface ChangeOrder {
  id: string;
  projectId: string;
  number: string;
  title: string;
  description: string;
  status: 'proposed' | 'under_review' | 'approved' | 'rejected' | 'executed';
  cost: number;
  impact: 'schedule' | 'cost' | 'scope' | 'all';
  requestedBy: string;
  requestedAt: string;
  approvedBy?: string;
  approvedAt?: string;
  executedAt?: string;
  attachments: string[];
}

// Document Types
export interface Document {
  id: string;
  projectId: string;
  type: 'estimate' | 'contract' | 'change_order' | 'pay_application' | 'other';
  name: string;
  fileUrl: string;
  fileSize: number;
  version: number;
  uploadedBy: string;
  uploadedAt: string;
  tags: string[];
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  read: boolean;
  link?: string;
  createdAt: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}
