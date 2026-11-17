import type { TopServicesFilters } from "./report.types";

export const reportKeys = {
  all: ["reports"] as const,
  topServices: (filters: TopServicesFilters) =>
    [...reportKeys.all, "top-services", filters] as const,
};
