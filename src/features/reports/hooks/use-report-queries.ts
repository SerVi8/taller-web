import { useQuery } from "@tanstack/react-query";
import { reportApi } from "../api/report.api";
import { reportKeys } from "../model/report.keys";
import type { TopServicesFilters } from "../model/report.types";

export function useTopServicesReport(
  filters: TopServicesFilters,
  enabled = true,
) {
  return useQuery({
    queryKey: reportKeys.topServices(filters),
    queryFn: () => reportApi.getTopServices(filters),
    enabled,
    placeholderData: (previousData) => previousData,
  });
}
