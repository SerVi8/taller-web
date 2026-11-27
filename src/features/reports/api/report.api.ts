import { api } from "@/lib/http/api-client";
import type {
  IncomeReportFilters,
  IncomeReportResponse,
  TopServicesFilters,
  TopServicesReportResponse,
} from "../model/report.types";

const reportsUrl = "/reports";

export const reportApi = {
  getTopServices: async (
    filters: TopServicesFilters,
  ): Promise<TopServicesReportResponse> =>
    (
      await api.get<TopServicesReportResponse>(`${reportsUrl}/top-services`, {
        params: {
          ...(filters.from ? { from: filters.from } : {}),
          ...(filters.to ? { to: filters.to } : {}),
          ...(filters.limit ? { limit: filters.limit } : {}),
        },
      })
    ).data,

  getIncomeReport: async (
    filters: IncomeReportFilters,
  ): Promise<IncomeReportResponse> =>
    (
      await api.get<IncomeReportResponse>(`${reportsUrl}/income`, {
        params: {
          ...(filters.from ? { from: filters.from } : {}),
          ...(filters.to ? { to: filters.to } : {}),
          groupBy: filters.groupBy,
        },
      })
    ).data,
};
