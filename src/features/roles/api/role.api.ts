import { api } from "@/lib/http/api-client";
import type { PermissionKey } from "@/features/auth/model/auth.types";
import type {
  CreateRoleInput,
  PermissionsCatalogResponse,
  RoleItem,
  UpdateRoleInput,
} from "../model/role.types";

const rolesUrl = "/roles";

export const roleApi = {
  getCatalog: async (): Promise<PermissionsCatalogResponse> =>
    (await api.get<PermissionsCatalogResponse>(`${rolesUrl}/catalog`)).data,

  list: async (): Promise<RoleItem[]> =>
    (await api.get<RoleItem[]>(rolesUrl)).data,

  create: async (data: CreateRoleInput): Promise<RoleItem> =>
    (await api.post<RoleItem>(rolesUrl, data)).data,

  update: async (id: number, data: UpdateRoleInput): Promise<RoleItem> =>
    (await api.patch<RoleItem>(`${rolesUrl}/${id}`, data)).data,

  updatePermissions: async (
    id: number,
    permissions: PermissionKey[],
  ): Promise<RoleItem> =>
    (
      await api.put<RoleItem>(`${rolesUrl}/${id}/permissions`, {
        permissions,
      })
    ).data,

  remove: async (id: number): Promise<void> => {
    await api.delete(`${rolesUrl}/${id}`);
  },
};
