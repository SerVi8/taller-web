import { useQuery } from "@tanstack/react-query";
import { vehicleApi } from "../api/vehicle.api";
import { vehicleKeys } from "../model/vehicle.keys";
import type { VehicleFilters } from "../model/vehicle.types";

export function useVehicles(filters: VehicleFilters) {
  return useQuery({
    queryKey: vehicleKeys.list(filters),
    queryFn: () => vehicleApi.list(filters),
    placeholderData: (prev) => prev,
  });
}

export function useVehicleClinicalHistory(idOrPlate: string | undefined) {
  return useQuery({
    queryKey: vehicleKeys.history(idOrPlate ?? ""),
    queryFn: () => vehicleApi.getClinicalHistory(idOrPlate!),
    enabled: Boolean(idOrPlate && idOrPlate.trim().length > 0),
  });
}
