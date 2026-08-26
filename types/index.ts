export type UserRole = 'manager' | 'supervisor' | 'staff';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  warehouseId: string;
  phone: string;
  avatar: string;
  createdAt: Date;
}

export interface Warehouse {
  id: string;
  name: string;
  address: string;
  capacity: number;
  managerId: string;
  locationCount: number;
  createdAt: Date;
}

export type InventoryStatus = 'in_stock' | 'low_stock' | 'out_of_stock' | 'damaged' | 'quarantined';

export interface Inventory {
  id: string;
  skuId: string;
  productName: string;
  description: string;
  quantity: number;
  reorderLevel: number;
  warehouseId: string;
  binLocation: string;
  category: string;
  unitPrice: number;
  image: string;
  status: InventoryStatus;
  lastUpdated: Date;
}

export interface BinLocation {
  id: string;
  warehouseId: string;
  aisle: string;
  section: string;
  shelf: string;
  level: string;
  capacity: number;
  currentStock: number;
}

export type MovementType = 'receive' | 'ship' | 'transfer' | 'adjustment' | 'count';

export interface StockMovement {
  id: string;
  inventoryId: string;
  type: MovementType;
  quantity: number;
  fromBin: string | null;
  toBin: string | null;
  staffId: string;
  timestamp: Date;
  reason: string;
}

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'on_hold';
export type TaskType = 'pick' | 'pack' | 'receive' | 'count' | 'transfer' | 'putaway';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  staffId: string | null;
  type: TaskType;
  status: TaskStatus;
  warehouseId: string;
  priority: TaskPriority;
  title: string;
  description: string;
  dueDate: Date;
  assignedBy: string;
  items: string[];
  createdAt: Date;
}

export type ReceivingStatus = 'draft' | 'pending' | 'in_progress' | 'partial' | 'completed' | 'discrepancy';

export interface ReceivingOrder {
  id: string;
  poNumber: string;
  status: ReceivingStatus;
  itemCount: number;
  receivedCount: number;
  staffId: string | null;
  supplier: string;
  expectedDate: Date;
  timestamp: Date;
  discrepancies: string[];
}

export type ShippingStatus = 'pending' | 'picking' | 'picked' | 'packing' | 'packed' | 'ready_to_ship' | 'shipped';

export interface ShippingOrder {
  id: string;
  orderNumber: string;
  status: ShippingStatus;
  items: { skuId: string; quantity: number; picked: boolean }[];
  pickedBy: string | null;
  packedBy: string | null;
  customer: string;
  address: string;
  timestamp: Date;
  trackingId: string | null;
}

export type AlertType = 'low_stock' | 'out_of_stock' | 'discrepancy' | 'expiring' | 'system';
export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface Alert {
  id: string;
  type: AlertType;
  inventoryId: string | null;
  message: string;
  severity: AlertSeverity;
  warehouseId: string;
  acknowledged: boolean;
  createdAt: Date;
}

export interface DashboardStats {
  totalItems: number;
  lowStockItems: number;
  pendingTasks: number;
  shipmentsToday: number;
  receivingsToday: number;
  utilizationPercent: number;
}