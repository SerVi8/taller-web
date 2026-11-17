import { api } from "@/lib/http/api-client";
import type {
  CreateServiceInput,
  Service,
  ServiceFilters,
  ServicesResponse,
  UpdateServiceInput,
} from "../model/service.types";

const servicesUrl = "/services";

export const serviceApi = {
  list: async (filters: ServiceFilters): Promise<ServicesResponse> =>
    (await api.get<ServicesResponse>(servicesUrl, { params: filters })).data,
  getById: async (id: number): Promise<Service> =>
    (await api.get<Service>(`${servicesUrl}/${id}`)).data,
  create: async (data: CreateServiceInput): Promise<Service> =>
    (await api.post<Service>(servicesUrl, data)).data,
  update: async (id: number, data: UpdateServiceInput): Promise<Service> =>
    (await api.patch<Service>(`${servicesUrl}/${id}`, data)).data,
  remove: async (id: number): Promise<void> => {
    await api.delete(`${servicesUrl}/${id}`);
  },
};
