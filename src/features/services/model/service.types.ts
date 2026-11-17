import type { Pagination } from "@/types/api.types";

export interface Service {
  id: number;
  name: string;
  description: string | null;
  defaultPrice: string | number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateServiceInput {
  name: string;
  description?: string | null;
  defaultPrice: number;
  active?: boolean;
}

export interface UpdateServiceInput {
  name?: string;
  description?: string | null;
  defaultPrice?: number;
  active?: boolean;
}

export interface ServiceFilters {
  q?: string;
  status: "active" | "inactive" | "all";
  page: number;
  limit: number;
}

export interface ServicesResponse {
  data: Service[];
  meta: Pagination;
}
