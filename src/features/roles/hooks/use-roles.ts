import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AUTH_QUERY_KEY } from "@/features/auth/model/auth.keys";
import type { PermissionKey } from "@/features/auth/model/auth.types";
import { roleApi } from "../api/role.api";
import { roleKeys } from "../model/role.keys";
import type { CreateRoleInput, UpdateRoleInput } from "../model/role.types";

export function usePermissionsCatalog() {
  return useQuery({
    queryKey: roleKeys.catalog(),
    queryFn: () => roleApi.getCatalog(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useRoles() {
  return useQuery({
    queryKey: roleKeys.list(),
    queryFn: () => roleApi.list(),
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateRoleInput) => roleApi.create(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: roleKeys.all });
    },
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateRoleInput }) =>
      roleApi.update(id, data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: roleKeys.all }),
        queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY }),
      ]);
    },
  });
}

export function useUpdateRolePermissions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      permissions,
    }: {
      id: number;
      permissions: PermissionKey[];
    }) => roleApi.updatePermissions(id, permissions),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: roleKeys.all }),
        queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY }),
      ]);
    },
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => roleApi.remove(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: roleKeys.all });
    },
  });
}
