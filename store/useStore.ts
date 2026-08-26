import { create } from 'zustand';
import * as Crypto from 'expo-crypto';
import type {
  Warehouse,
  Inventory,
  Task,
  Alert,
  ReceivingOrder,
  ShippingOrder,
  StockMovement,
  DashboardStats,
  TaskStatus,
  TaskPriority,
  InventoryStatus,
} from '@/types';

interface StoreState {
  // Data
  warehouses: Warehouse[];
  inventory: Inventory[];
  tasks: Task[];
  alerts: Alert[];
  receivingOrders: ReceivingOrder[];
  shippingOrders: ShippingOrder[];
  stockMovements: StockMovement[];
  
  // Selected warehouse
  currentWarehouseId: string;
  
  // Loading states
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchWarehouses: () => Promise<void>;
  setCurrentWarehouse: (id: string) => void;
  fetchInventory: () => Promise<void>;
  getInventoryById: (id: string) => Inventory | undefined;
  getInventoryByBin: (binLocation: string) => Inventory[];
  updateInventoryQuantity: (id: string, quantity: number) => Promise<void>;
  fetchTasks: () => Promise<void>;
  updateTaskStatus: (id: string, status: TaskStatus) => Promise<void>;
  assignTask: (taskId: string, staffId: string) => Promise<void>;
  fetchAlerts: () => Promise<void>;
  acknowledgeAlert: (id: string) => Promise<void>;
  fetchReceivingOrders: () => Promise<void>;
  fetchShippingOrders: () => Promise<void>;
  getDashboardStats: () => DashboardStats;
  searchInventory: (query: string) => Inventory[];
  filterInventoryByStatus: (status: InventoryStatus) => Inventory[];
  filterTasksByPriority: (priority: TaskPriority) => Task[];
  recordStockMovement: (movement: Omit<StockMovement, 'id' | 'timestamp'>) => Promise<void>;
}

const mockWarehouses: Warehouse[] = [
  {
    id: 'wh-001',
    name: 'Main Distribution Center',
    address: '1250 Warehouse Blvd, Chicago, IL 60601',
    capacity: 50000,
    managerId: 'usr-001',
    locationCount: 2400,
    createdAt: new Date('2022-01-01'),
  },
  {
    id: 'wh-002',
    name: 'East Coast Hub',
    address: '890 Industrial Park, Newark, NJ 07102',
    capacity: 35000,
    managerId: 'usr-004',
    locationCount: 1800,
    createdAt: new Date('2022-06-15'),
  },
  {
    id: 'wh-003',
    name: 'West Coast Fulfillment',
    address: '4500 Commerce Way, Los Angeles, CA 90001',
    capacity: 45000,
    managerId: 'usr-007',
    locationCount: 2100,
    createdAt: new Date('2023-02-01'),
  },
];

const mockInventory: Inventory[] = [
  {
    id: 'inv-001',
    skuId: 'SKU-7845',
    productName: 'Industrial Safety Helmet',
    description: 'OSHA-compliant hard hat with adjustable suspension',
    quantity: 245,
    reorderLevel: 50,
    warehouseId: 'wh-001',
    binLocation: 'A-12-3-B',
    category: 'Safety Equipment',
    unitPrice: 24.99,
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400',
    status: 'in_stock',
    lastUpdated: new Date(),
  },
  {
    id: 'inv-002',
    skuId: 'SKU-3291',
    productName: 'Pallet Jack - Electric',
    description: 'Heavy-duty electric pallet jack, 5000 lb capacity',
    quantity: 12,
    reorderLevel: 5,
    warehouseId: 'wh-001',
    binLocation: 'B-01-1-A',
    category: 'Equipment',
    unitPrice: 2499.00,
    image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=400',
    status: 'in_stock',
    lastUpdated: new Date(),
  },
  {
    id: 'inv-003',
    skuId: 'SKU-9012',
    productName: 'Shipping Labels (Roll 500)',
    description: 'Thermal shipping labels, 4x6 inch',
    quantity: 18,
    reorderLevel: 25,
    warehouseId: 'wh-001',
    binLocation: 'C-05-2-D',
    category: 'Packaging',
    unitPrice: 19.99,
    image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400',
    status: 'low_stock',
    lastUpdated: new Date(),
  },
  {
    id: 'inv-004',
    skuId: 'SKU-5567',
    productName: 'Stretch Wrap Film',
    description: 'Industrial stretch wrap, 18" x 1500ft',
    quantity: 0,
    reorderLevel: 20,
    warehouseId: 'wh-001',
    binLocation: 'C-06-1-A',
    category: 'Packaging',
    unitPrice: 34.50,
    image: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400',
    status: 'out_of_stock',
    lastUpdated: new Date(),
  },
  {
    id: 'inv-005',
    skuId: 'SKU-2234',
    productName: 'Forklift Propane Tank',
    description: '33 lb propane cylinder for forklifts',
    quantity: 45,
    reorderLevel: 15,
    warehouseId: 'wh-001',
    binLocation: 'D-01-1-A',
    category: 'Fuel',
    unitPrice: 89.00,
    image: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400',
    status: 'in_stock',
    lastUpdated: new Date(),
  },
  {
    id: 'inv-006',
    skuId: 'SKU-8890',
    productName: 'Barcode Scanner - Wireless',
    description: 'Handheld wireless barcode scanner with dock',
    quantity: 8,
    reorderLevel: 10,
    warehouseId: 'wh-001',
    binLocation: 'E-02-3-C',
    category: 'Technology',
    unitPrice: 299.00,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
    status: 'low_stock',
    lastUpdated: new Date(),
  },
  {
    id: 'inv-007',
    skuId: 'SKU-1123',
    productName: 'Heavy Duty Shelving Unit',
    description: 'Steel industrial shelving, 72x48x24 inches',
    quantity: 156,
    reorderLevel: 30,
    warehouseId: 'wh-001',
    binLocation: 'F-08-1-A',
    category: 'Storage',
    unitPrice: 189.00,
    image: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400',
    status: 'in_stock',
    lastUpdated: new Date(),
  },
  {
    id: 'inv-008',
    skuId: 'SKU-4456',
    productName: 'Safety Vest - High Vis',
    description: 'ANSI Class 2 reflective safety vest',
    quantity: 3,
    reorderLevel: 50,
    warehouseId: 'wh-001',
    binLocation: 'A-12-4-A',
    category: 'Safety Equipment',
    unitPrice: 14.99,
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400',
    status: 'low_stock',
    lastUpdated: new Date(),
  },
];

const mockTasks: Task[] = [
  {
    id: 'task-001',
    staffId: 'usr-003',
    type: 'pick',
    status: 'in_progress',
    warehouseId: 'wh-001',
    priority: 'high',
    title: 'Pick Order #ORD-4521',
    description: 'Pick 15 items for customer shipment',
    dueDate: new Date(Date.now() + 2 * 60 * 60 * 1000),
    assignedBy: 'usr-002',
    items: ['inv-001', 'inv-002', 'inv-005'],
    createdAt: new Date(),
  },
  {
    id: 'task-002',
    staffId: null,
    type: 'receive',
    status: 'pending',
    warehouseId: 'wh-001',
    priority: 'urgent',
    title: 'Receive PO #PO-7892',
    description: 'Incoming shipment from Supplier ABC - 50 pallets',
    dueDate: new Date(Date.now() + 1 * 60 * 60 * 1000),
    assignedBy: 'usr-001',
    items: [],
    createdAt: new Date(),
  },
  {
    id: 'task-003',
    staffId: 'usr-003',
    type: 'count',
    status: 'pending',
    warehouseId: 'wh-001',
    priority: 'medium',
    title: 'Cycle Count - Aisle A',
    description: 'Perform cycle count for bins A-01 through A-15',
    dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
    assignedBy: 'usr-002',
    items: ['inv-001', 'inv-008'],
    createdAt: new Date(),
  },
  {
    id: 'task-004',
    staffId: null,
    type: 'transfer',
    status: 'pending',
    warehouseId: 'wh-001',
    priority: 'low',
    title: 'Transfer to Zone B',
    description: 'Move overflow inventory from Zone A to Zone B',
    dueDate: new Date(Date.now() + 48 * 60 * 60 * 1000),
    assignedBy: 'usr-001',
    items: ['inv-007'],
    createdAt: new Date(),
  },
  {
    id: 'task-005',
    staffId: 'usr-003',
    type: 'pack',
    status: 'completed',
    warehouseId: 'wh-001',
    priority: 'high',
    title: 'Pack Order #ORD-4520',
    description: 'Pack and verify order for express shipping',
    dueDate: new Date(Date.now() - 2 * 60 * 60 * 1000),
    assignedBy: 'usr-002',
    items: ['inv-001', 'inv-005'],
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
  },
];

const mockAlerts: Alert[] = [
  {
    id: 'alert-001',
    type: 'out_of_stock',
    inventoryId: 'inv-004',
    message: 'Stretch Wrap Film (SKU-5567) is out of stock',
    severity: 'critical',
    warehouseId: 'wh-001',
    acknowledged: false,
    createdAt: new Date(),
  },
  {
    id: 'alert-002',
    type: 'low_stock',
    inventoryId: 'inv-003',
    message: 'Shipping Labels (SKU-9012) below reorder level',
    severity: 'warning',
    warehouseId: 'wh-001',
    acknowledged: false,
    createdAt: new Date(Date.now() - 30 * 60 * 1000),
  },
  {
    id: 'alert-003',
    type: 'low_stock',
    inventoryId: 'inv-006',
    message: 'Barcode Scanner (SKU-8890) below reorder level',
    severity: 'warning',
    warehouseId: 'wh-001',
    acknowledged: true,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: 'alert-004',
    type: 'low_stock',
    inventoryId: 'inv-008',
    message: 'Safety Vest (SKU-4456) critically low - only 3 remaining',
    severity: 'critical',
    warehouseId: 'wh-001',
    acknowledged: false,
    createdAt: new Date(Date.now() - 15 * 60 * 1000),
  },
];

const mockReceivingOrders: ReceivingOrder[] = [
  {
    id: 'ro-001',
    poNumber: 'PO-7892',
    status: 'pending',
    itemCount: 50,
    receivedCount: 0,
    staffId: null,
    supplier: 'Global Supply Co.',
    expectedDate: new Date(Date.now() + 2 * 60 * 60 * 1000),
    timestamp: new Date(),
    discrepancies: [],
  },
  {
    id: 'ro-002',
    poNumber: 'PO-7891',
    status: 'in_progress',
    itemCount: 120,
    receivedCount: 85,
    staffId: 'usr-003',
    supplier: 'Industrial Parts Inc.',
    expectedDate: new Date(),
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
    discrepancies: ['2 items damaged in transit'],
  },
  {
    id: 'ro-003',
    poNumber: 'PO-7890',
    status: 'completed',
    itemCount: 75,
    receivedCount: 75,
    staffId: 'usr-003',
    supplier: 'Safety First Ltd.',
    expectedDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
    timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000),
    discrepancies: [],
  },
];

const mockShippingOrders: ShippingOrder[] = [
  {
    id: 'so-001',
    orderNumber: 'ORD-4521',
    status: 'picking',
    items: [
      { skuId: 'SKU-7845', quantity: 10, picked: true },
      { skuId: 'SKU-2234', quantity: 3, picked: false },
      { skuId: 'SKU-1123', quantity: 2, picked: false },
    ],
    pickedBy: 'usr-003',
    packedBy: null,
    customer: 'Acme Corporation',
    address: '123 Business Park, Suite 400, Dallas, TX 75201',
    timestamp: new Date(),
    trackingId: null,
  },
  {
    id: 'so-002',
    orderNumber: 'ORD-4520',
    status: 'packed',
    items: [
      { skuId: 'SKU-7845', quantity: 5, picked: true },
      { skuId: 'SKU-2234', quantity: 2, picked: true },
    ],
    pickedBy: 'usr-003',
    packedBy: 'usr-003',
    customer: 'BuildRight Construction',
    address: '890 Industrial Ave, Phoenix, AZ 85001',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    trackingId: 'TRK-89012345',
  },
  {
    id: 'so-003',
    orderNumber: 'ORD-4519',
    status: 'shipped',
    items: [
      { skuId: 'SKU-9012', quantity: 20, picked: true },
      { skuId: 'SKU-5567', quantity: 10, picked: true },
    ],
    pickedBy: 'usr-003',
    packedBy: 'usr-003',
    customer: 'Metro Logistics',
    address: '456 Shipping Lane, Atlanta, GA 30301',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
    trackingId: 'TRK-78901234',
  },
];

export const useStore = create<StoreState>((set, get) => ({
  warehouses: [],
  inventory: [],
  tasks: [],
  alerts: [],
  receivingOrders: [],
  shippingOrders: [],
  stockMovements: [],
  currentWarehouseId: 'wh-001',
  isLoading: false,
  error: null,

  fetchWarehouses: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      set({ warehouses: mockWarehouses, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to fetch warehouses', isLoading: false });
    }
  },

  setCurrentWarehouse: (id: string) => {
    set({ currentWarehouseId: id });
  },

  fetchInventory: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
      const { currentWarehouseId } = get();
      const filtered = mockInventory.filter((i) => i.warehouseId === currentWarehouseId);
      set({ inventory: filtered, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to fetch inventory', isLoading: false });
    }
  },

  getInventoryById: (id: string) => {
    return get().inventory.find((i) => i.id === id || i.skuId === id);
  },

  getInventoryByBin: (binLocation: string) => {
    return get().inventory.filter((i) => i.binLocation.startsWith(binLocation));
  },

  updateInventoryQuantity: async (id: string, quantity: number) => {
    set({ isLoading: true });
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      set((state) => ({
        inventory: state.inventory.map((i) => {
          if (i.id === id) {
            let status: InventoryStatus = 'in_stock';
            if (quantity === 0) status = 'out_of_stock';
            else if (quantity <= i.reorderLevel) status = 'low_stock';
            return { ...i, quantity, status, lastUpdated: new Date() };
          }
          return i;
        }),
        isLoading: false,
      }));
    } catch (error) {
      set({ error: 'Failed to update inventory', isLoading: false });
    }
  },

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const { currentWarehouseId } = get();
      const filtered = mockTasks.filter((t) => t.warehouseId === currentWarehouseId);
      set({ tasks: filtered, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to fetch tasks', isLoading: false });
    }
  },

  updateTaskStatus: async (id: string, status: TaskStatus) => {
    set({ isLoading: true });
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === id ? { ...t, status } : t
        ),
        isLoading: false,
      }));
    } catch (error) {
      set({ error: 'Failed to update task', isLoading: false });
    }
  },

  assignTask: async (taskId: string, staffId: string) => {
    set({ isLoading: true });
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === taskId ? { ...t, staffId, status: 'in_progress' as TaskStatus } : t
        ),
        isLoading: false,
      }));
    } catch (error) {
      set({ error: 'Failed to assign task', isLoading: false });
    }
  },

  fetchAlerts: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const { currentWarehouseId } = get();
      const filtered = mockAlerts.filter((a) => a.warehouseId === currentWarehouseId);
      set({ alerts: filtered, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to fetch alerts', isLoading: false });
    }
  },

  acknowledgeAlert: async (id: string) => {
    set({ isLoading: true });
    try {
      await new Promise((resolve) => setTimeout(resolve, 200));
      set((state) => ({
        alerts: state.alerts.map((a) =>
          a.id === id ? { ...a, acknowledged: true } : a
        ),
        isLoading: false,
      }));
    } catch (error) {
      set({ error: 'Failed to acknowledge alert', isLoading: false });
    }
  },

  fetchReceivingOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      set({ receivingOrders: mockReceivingOrders, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to fetch receiving orders', isLoading: false });
    }
  },

  fetchShippingOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      set({ shippingOrders: mockShippingOrders, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to fetch shipping orders', isLoading: false });
    }
  },

  getDashboardStats: (): DashboardStats => {
    const { inventory, tasks, shippingOrders, receivingOrders, warehouses, currentWarehouseId } = get();
    const warehouse = warehouses.find((w) => w.id === currentWarehouseId);
    const totalCapacity = warehouse?.capacity || 50000;
    const totalStock = inventory.reduce((sum, i) => sum + i.quantity, 0);

    return {
      totalItems: inventory.length,
      lowStockItems: inventory.filter((i) => i.status === 'low_stock' || i.status === 'out_of_stock').length,
      pendingTasks: tasks.filter((t) => t.status === 'pending' || t.status === 'in_progress').length,
      shipmentsToday: shippingOrders.filter((s) => s.status !== 'shipped').length,
      receivingsToday: receivingOrders.filter((r) => r.status !== 'completed').length,
      utilizationPercent: Math.round((totalStock / totalCapacity) * 100),
    };
  },

  searchInventory: (query: string) => {
    const { inventory } = get();
    const lowerQuery = query.toLowerCase();
    return inventory.filter(
      (i) =>
        i.productName.toLowerCase().includes(lowerQuery) ||
        i.skuId.toLowerCase().includes(lowerQuery) ||
        i.binLocation.toLowerCase().includes(lowerQuery)
    );
  },

  filterInventoryByStatus: (status: InventoryStatus) => {
    return get().inventory.filter((i) => i.status === status);
  },

  filterTasksByPriority: (priority: TaskPriority) => {
    return get().tasks.filter((t) => t.priority === priority);
  },

  recordStockMovement: async (movement: Omit<StockMovement, 'id' | 'timestamp'>) => {
    set({ isLoading: true });
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const newMovement: StockMovement = {
        ...movement,
        id: Crypto.randomUUID(),
        timestamp: new Date(),
      };
      set((state) => ({
        stockMovements: [newMovement, ...state.stockMovements],
        isLoading: false,
      }));
    } catch (error) {
      set({ error: 'Failed to record movement', isLoading: false });
    }
  },
}));