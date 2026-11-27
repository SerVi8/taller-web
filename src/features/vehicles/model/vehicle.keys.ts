import type { VehicleFilters } from "./vehicle.types";

export const vehicleKeys = {
  all: ["vehicles"] as const,
  lists: () => [...vehicleKeys.all, "list"] as const,
  list: (filters: VehicleFilters) => [...vehicleKeys.lists(), filters] as const,
  histories: () => [...vehicleKeys.all, "history"] as const,
  history: (idOrPlate: string) =>
    [...vehicleKeys.histories(), idOrPlate.toUpperCase()] as const,
};
