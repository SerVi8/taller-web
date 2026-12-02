import { useEffect, type FC } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormActions } from "@/components/forms/FormAction";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  changePasswordFormSchema,
  type ChangePasswordFormValues,
} from "../model/user.schema";
import type { User } from "../model/user.types";

type UserPasswordModalProps = {
  open: boolean;
  user?: User;
  isSubmitting?: boolean;
  onSubmit: (data: ChangePasswordFormValues) => Promise<void>;
  onClose: () => void;
};

export const UserPasswordModal: FC<UserPasswordModalProps> = ({
  open,
  user,
  isSubmitting = false,
  onSubmit,
  onClose,
}) => {
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({ password: "", confirmPassword: "" });
    }
  }, [open, reset]);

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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cambiar contraseña</DialogTitle>
          <DialogDescription>
            {user
              ? `Ingresa la nueva contraseña para ${user.name}.`
              : "Ingresa la nueva contraseña del usuario."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="new-password">Nueva contraseña *</FieldLabel>
              <Input
                id="new-password"
                type="password"
                placeholder="Mínimo 6 caracteres"
                aria-invalid={Boolean(errors.password)}
                {...register("password")}
              />
              <FieldError errors={[errors.password]} />
            </Field>

            <Field>
              <FieldLabel htmlFor="confirm-password">
                Confirmar contraseña *
              </FieldLabel>
              <Input
                id="confirm-password"
                type="password"
                placeholder="Repite la nueva contraseña"
                aria-invalid={Boolean(errors.confirmPassword)}
                {...register("confirmPassword")}
              />
              <FieldError errors={[errors.confirmPassword]} />
            </Field>

            <FormActions>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Actualizando..." : "Actualizar contraseña"}
              </Button>
              <Button variant="outline" type="button" onClick={handleCancel}>
                Cancelar
              </Button>
            </FormActions>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
};
