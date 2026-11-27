import { api } from "@/lib/http/api-client";
import type {
  VehicleClinicalHistoryResponse,
  VehicleFilters,
  VehiclesResponse,
} from "../model/vehicle.types";

const vehiclesUrl = "/vehicles";

export const vehicleApi = {
  list: async (filters: VehicleFilters): Promise<VehiclesResponse> =>
    (await api.get<VehiclesResponse>(vehiclesUrl, { params: filters })).data,

  getClinicalHistory: async (
    idOrPlate: string,
  ): Promise<VehicleClinicalHistoryResponse> =>
    (
      await api.get<VehicleClinicalHistoryResponse>(
        `${vehiclesUrl}/${encodeURIComponent(idOrPlate.trim())}/history`,
      )
    ).data,
};
