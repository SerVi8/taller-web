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
