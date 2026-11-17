import { api } from "@/lib/http/api-client";
import type {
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
};
