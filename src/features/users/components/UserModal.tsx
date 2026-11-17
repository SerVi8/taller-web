import type { FC } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  CreateUserFormValues,
  UpdateUserFormValues,
} from "../model/user.schema";
import type { User } from "../model/user.types";
import { UserForm } from "./UserForm";

type UserModalProps = {
  open: boolean;
  user?: User;
  isLoadingUser?: boolean;
  isSubmitting?: boolean;
  onSubmitCreate: (data: CreateUserFormValues) => Promise<void>;
  onSubmitUpdate: (data: UpdateUserFormValues) => Promise<void>;
  onClose: () => void;
};

export const UserModal: FC<UserModalProps> = ({
  open,
  user,
  isLoadingUser = false,
  isSubmitting = false,
  onSubmitCreate,
  onSubmitUpdate,
  onClose,
}) => {
  const isEditing = Boolean(user);

  const handleCancel = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={isSubmitting ? undefined : (o) => !o && onClose()}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar usuario" : "Nuevo usuario"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Modifica los datos de acceso, rol o estado del usuario."
              : "Registra un nuevo usuario en el sistema."}
          </DialogDescription>
        </DialogHeader>
        {isLoadingUser ? (
          <p className="py-8 text-center text-muted-foreground">
            Cargando información del usuario...
          </p>
        ) : (
          <UserForm
            user={user}
            onSubmitCreate={onSubmitCreate}
            onSubmitUpdate={onSubmitUpdate}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
