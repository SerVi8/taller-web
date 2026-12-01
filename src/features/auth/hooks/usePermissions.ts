import { useCallback } from "react";
import { useAuth } from "./useAuth";
import type { PermissionKey } from "../model/auth.types";

export function usePermissions() {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  const can = useCallback(
    (permission?: PermissionKey): boolean => {
      if (!permission) return true;
      if (!user) return false;
      if (user.role === "admin") return true;
      if (Array.isArray(user.permissions)) {
        return user.permissions.includes(permission);
      }
      return false;
    },
    [user],
  );

  const canAny = useCallback(
    (...permissions: PermissionKey[]): boolean => {
      if (permissions.length === 0) return true;
      return permissions.some((p) => can(p));
    },
    [can],
  );

  return {
    can,
    canAny,
    isAdmin,
    permissions: user?.permissions ?? [],
  };
}
