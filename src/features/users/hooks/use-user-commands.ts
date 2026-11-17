import { toastError, toastSuccess } from "@/lib/feedback/toast";
import { getApiErrorMessage } from "@/lib/http/get-api-error-message";
import type {
  ChangePasswordFormValues,
  CreateUserFormValues,
  UpdateUserFormValues,
} from "../model/user.schema";
import type { User } from "../model/user.types";
import {
  useCreateUser,
  useDeleteUser,
  useUpdateUser,
  useUpdateUserPassword,
} from "./use-user-mutations";

export function useUserCommands() {
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const updatePassword = useUpdateUserPassword();
  const deleteUser = useDeleteUser();

  const saveCreateUser = async (values: CreateUserFormValues) => {
    try {
      await createUser.mutateAsync(values);
      toastSuccess("Usuario creado correctamente.");
      return true;
    } catch (error) {
      toastError(
        getApiErrorMessage(error, "No se pudo crear el usuario."),
      );
      return false;
    }
  };

  const saveUpdateUser = async (id: number, values: UpdateUserFormValues) => {
    try {
      await updateUser.mutateAsync({ id, data: values });
      toastSuccess("Usuario actualizado correctamente.");
      return true;
    } catch (error) {
      toastError(
        getApiErrorMessage(error, "No se pudo actualizar el usuario."),
      );
      return false;
    }
  };

  const saveUserPassword = async (
    id: number,
    values: ChangePasswordFormValues,
  ) => {
    try {
      await updatePassword.mutateAsync({
        id,
        data: { password: values.password },
      });
      toastSuccess("Contraseña actualizada correctamente.");
      return true;
    } catch (error) {
      toastError(
        getApiErrorMessage(error, "No se pudo actualizar la contraseña."),
      );
      return false;
    }
  };

  const removeUser = async (user: User) => {
    try {
      await deleteUser.mutateAsync(user.id);
      toastSuccess("Usuario desactivado correctamente.");
      return true;
    } catch (error) {
      toastError(
        getApiErrorMessage(error, "No se pudo desactivar el usuario."),
      );
      return false;
    }
  };

  return {
    saveCreateUser,
    saveUpdateUser,
    saveUserPassword,
    removeUser,
    isSaving: createUser.isPending || updateUser.isPending,
    isUpdatingPassword: updatePassword.isPending,
    isDeleting: deleteUser.isPending,
  };
}
