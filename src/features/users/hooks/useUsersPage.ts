import { useState } from "react";
import { useCrudDialogs } from "@/hooks/use-crud-dialogs";
import { useListFilters } from "@/hooks/useListFilters";
import type {
  ChangePasswordFormValues,
  CreateUserFormValues,
  UpdateUserFormValues,
} from "../model/user.schema";
import type { User, UserRole } from "../model/user.types";
import { useUserCommands } from "./use-user-commands";
import { useUser, useUsers } from "./use-user-queries";

export function useUsersPage() {
  const list = useListFilters<{ role: UserRole | "all" }>({
    extra: { role: "all" },
  });
  const dialogs = useCrudDialogs<User>();
  const [passwordTarget, setPasswordTarget] = useState<User | undefined>();

  const usersQuery = useUsers(list.filters);
  const needsDetail = dialogs.dialog.type === "edit";
  const detailQuery = useUser(needsDetail ? dialogs.item?.id : undefined);

  const {
    saveCreateUser,
    saveUpdateUser,
    saveUserPassword,
    removeUser,
    isSaving,
    isUpdatingPassword,
    isDeleting,
  } = useUserCommands();

  const handleCreateSubmit = async (data: CreateUserFormValues) => {
    if (await saveCreateUser(data)) dialogs.close();
  };

  const handleUpdateSubmit = async (data: UpdateUserFormValues) => {
    if (dialogs.dialog.type !== "edit") return;
    if (await saveUpdateUser(dialogs.dialog.item.id, data)) dialogs.close();
  };

  const handlePasswordSubmit = async (data: ChangePasswordFormValues) => {
    if (!passwordTarget) return;
    if (await saveUserPassword(passwordTarget.id, data)) {
      setPasswordTarget(undefined);
    }
  };

  const handleDelete = async () => {
    if (dialogs.dialog.type !== "delete") return;
    if (await removeUser(dialogs.dialog.item)) dialogs.close();
  };

  return {
    list,
    dialogs,
    usersQuery,
    detailQuery,
    passwordTarget,
    openPasswordModal: (user: User) => setPasswordTarget(user),
    closePasswordModal: () => setPasswordTarget(undefined),
    isSaving,
    isUpdatingPassword,
    isDeleting,
    handleCreateSubmit,
    handleUpdateSubmit,
    handlePasswordSubmit,
    handleDelete,
  };
}
