import type { Pagination } from "@/types/api.types";

export const USER_ROLES = ["admin", "mecanico"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrador",
  mecanico: "Mecánico",
};

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  active?: boolean;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  role?: UserRole;
  active?: boolean;
}

export interface UpdateUserPasswordInput {
  password: string;
}

export interface UserFilters {
  q?: string;
  role?: UserRole | "all";
  status: "active" | "inactive" | "all";
  page: number;
  limit: number;
}

export interface UsersResponse {
  data: User[];
  meta: Pagination;
}
