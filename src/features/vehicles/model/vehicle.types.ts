import type { Pagination } from "@/types/api.types";
import type {
  WorkOrder,
  WorkOrderStatus,
} from "@/features/orders/model/order.types";

export interface VehicleOwnerSummary {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  active?: boolean;
}

export interface VehicleListItem {
  id: number;
  clientId: number;
  plate: string;
  model: string | null;
  year: number | null;
  color: string | null;
  active: boolean;
  ordersCount: number;
  lastVisitAt: string | null;
  lastMileage: number | null;
  activeOrderCode: string | null;
  client?: VehicleOwnerSummary;
  createdAt: string;
  updatedAt: string;
}

export interface VehicleFilters {
  page: number;
  limit: number;
  q?: string;
  status?: "active" | "inactive" | "all";
  clientId?: number;
}

export interface VehiclesResponse {
  data: VehicleListItem[];
  meta: Pagination;
}

export interface VehicleFrequentProduct {
  productId: number;
  sku: string;
  name: string;
  unit: string;
  timesUsed: number;
  totalQuantity: number;
  lastUsedAt: string;
}

export interface VehicleClinicalSummary {
  totalOrders: number;
  closedOrders: number;
  cancelledOrders: number;
  activeOrder: {
    id: number;
    code: string;
    status: WorkOrderStatus;
    openedAt: string;
  } | null;
  firstVisitAt: string | null;
  lastVisitAt: string | null;
  lastMileage: number | null;
  totalSpent: number;
  lastRecommendation: {
    orderCode: string;
    date: string;
    text: string;
  } | null;
  frequentProducts: VehicleFrequentProduct[];
}

export interface VehicleClinicalHistoryResponse {
  vehicle: {
    id: number;
    clientId: number;
    plate: string;
    model: string | null;
    year: number | null;
    color: string | null;
    active: boolean;
    createdAt: string;
    updatedAt: string;
    client?: VehicleOwnerSummary;
  };
  summary: VehicleClinicalSummary;
  orders: WorkOrder[];
}
