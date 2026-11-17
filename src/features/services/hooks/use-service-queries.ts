import { useQuery } from "@tanstack/react-query";
import { serviceApi } from "../api/service.api";
import { serviceKeys } from "../model/service.keys";
import type { ServiceFilters } from "../model/service.types";

export function useServices(filters: ServiceFilters) {
  return useQuery({
    queryKey: serviceKeys.list(filters),
    queryFn: () => serviceApi.list(filters),
    placeholderData: (previousData) => previousData,
  });
}

export function useService(id: number | undefined) {
  return useQuery({
    queryKey: serviceKeys.detail(id ?? 0),
    queryFn: () => serviceApi.getById(id!),
    enabled: id !== undefined,
  });
}
