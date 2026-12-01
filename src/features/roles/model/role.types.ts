import type { PermissionKey } from "@/features/auth/model/auth.types";

export interface PermissionCatalogItem {
  key: PermissionKey;
  module: string;
  label: string;
  description: string;
}

export interface PermissionsCatalogResponse {
  permissions: PermissionCatalogItem[];
}

export interface RoleItem {
  id: number;
  key: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  usersCount: number;
  permissions: PermissionKey[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoleInput {
  name: string;
  description?: string | null;
  permissions?: PermissionKey[];
}

export interface UpdateRoleInput {
  name?: string;
  description?: string | null;
}
