import type { Pagination } from "@/types/api.types";

export const DEFAULT_USER_ROLES = ["admin", "recepcionista", "mecanico"] as const;
export type UserRole = string;

export const FALLBACK_ROLE_LABELS: Record<string, string> = {
  admin: "Administrador",
  recepcionista: "Recepción / Encargado",
  mecanico: "Mecánico",
};

export function formatRoleLabel(
  roleKey: string,
  rolesMap?: Map<string, string>,
): string {
  return rolesMap?.get(roleKey) ?? FALLBACK_ROLE_LABELS[roleKey] ?? roleKey;
}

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
