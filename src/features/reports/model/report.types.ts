import type { WorkOrderStatus } from "@/features/orders/model/order.types";

export interface TopServicesFilters {
  from?: string;
  to?: string;
  limit?: number;
}

export interface TopServiceReportItem {
  serviceName: string;
  usageCount: number;
  completedCount: number;
  ordersCount: number;
  totalRevenue: number;
  avgPrice: number;
}

export interface TopServicesReportSummary {
  totalUsages: number;
  totalOrders: number;
  totalRevenue: number;
  distinctServices: number;
}

export interface TopServicesReportResponse {
  data: TopServiceReportItem[];
  summary: TopServicesReportSummary;
  period: {
    from: string | null;
    to: string | null;
  };
}

export type IncomeGroupBy = "day" | "week" | "month";

export interface IncomeReportFilters {
  from?: string;
  to?: string;
  groupBy: IncomeGroupBy;
}

export interface IncomeReportSummary {
  ordersCount: number;
  servicesRevenue: number;
  itemsRevenue: number;
  itemsCost: number;
  totalDiscount: number;
  netRevenue: number;
  grossProfit: number;
  expensesTotal: number;
  netProfit: number;
  avgTicket: number;
  inProgressCount: number;
  inProgressTotal: number;
}

export interface IncomeReportBucket {
  periodStart: string;
  ordersCount: number;
  servicesRevenue: number;
  itemsRevenue: number;
  totalDiscount: number;
  netRevenue: number;
  itemsCost: number;
  grossProfit: number;
}

export interface IncomeReportOrderItem {
  id: number;
  code: string;
  status: WorkOrderStatus;
  closedAt: string;
  clientName: string;
  vehiclePlate: string;
  vehicleModel: string | null;
  servicesRevenue: number;
  itemsRevenue: number;
  itemsCost: number;
  discount: number;
  netTotal: number;
  grossProfit: number;
}

export interface IncomeReportResponse {
  summary: IncomeReportSummary;
  series: IncomeReportBucket[];
  orders: IncomeReportOrderItem[];
  period: {
    from: string | null;
    to: string | null;
    groupBy: IncomeGroupBy;
  };
}
