export const PERMISSION_KEYS = [
  "orders.view",
  "orders.manage",
  "orders.discount",
  "orders.cancel",
  "clients.view",
  "clients.manage",
  "inventory.view",
  "inventory.view_costs",
  "inventory.manage_products",
  "inventory.register_entries",
  "services.view",
  "services.manage",
  "expenses.manage",
  "reports.services",
  "reports.income",
  "users.manage",
] as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[number];

export type UserRole = string;

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  roleName?: string;
  permissions?: PermissionKey[];
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  user: AuthUser;
  token?: string;
}
