import { useEffect, type FC } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormActions } from "@/components/forms/FormAction";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  createUserFormSchema,
  getCreateUserFormDefaults,
  getUpdateUserFormDefaults,
  updateUserFormSchema,
  type CreateUserFormValues,
  type UpdateUserFormValues,
} from "../model/user.schema";
import {
  USER_ROLES,
  USER_ROLE_LABELS,
  type User,
  type UserRole,
} from "../model/user.types";

type UserFormProps = {
  user?: User;
  onSubmitCreate: (data: CreateUserFormValues) => Promise<void>;
  onSubmitUpdate: (data: UpdateUserFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
};

export const UserForm: FC<UserFormProps> = ({
  user,
  onSubmitCreate,
  onSubmitUpdate,
  onCancel,
  isSubmitting = false,
}) => {
  if (user) {
    return (
      <EditUserForm
        user={user}
        onSubmit={onSubmitUpdate}
        onCancel={onCancel}
        isSubmitting={isSubmitting}
      />
    );
  }

  return (
    <CreateUserForm
      onSubmit={onSubmitCreate}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
    />
  );
};

const CreateUserForm: FC<{
  onSubmit: (data: CreateUserFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}> = ({ onSubmit, onCancel, isSubmitting }) => {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserFormSchema),
    defaultValues: getCreateUserFormDefaults(),
  });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-h-[75vh] overflow-y-auto pr-1"
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="name">Nombre de usuario</FieldLabel>
          <Input
            id="name"
            placeholder="Ej. juan.perez"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          <FieldError errors={[errors.name]} />
        </Field>

        <Field>
          <FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
          <Input
            id="email"
            type="email"
            placeholder="usuario@lubrillantas.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          <FieldError errors={[errors.email]} />
        </Field>

        <Field>
          <FieldLabel htmlFor="password">Contraseña</FieldLabel>
          <Input
            id="password"
            type="password"
            placeholder="Mínimo 6 caracteres"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          <FieldError errors={[errors.password]} />
        </Field>

        <Field>
          <FieldLabel>Rol</FieldLabel>
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(val) => field.onChange(val as UserRole)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>{USER_ROLE_LABELS[field.value]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {USER_ROLES.map((role) => (
                    <SelectItem key={role} value={role}>
                      {USER_ROLE_LABELS[role]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[errors.role]} />
        </Field>

        <FormActions>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Guardando..." : "Guardar"}
          </Button>
          <Button variant="outline" type="button" onClick={onCancel}>
            Cancelar
          </Button>
        </FormActions>
      </FieldGroup>
    </form>
  );
};

const EditUserForm: FC<{
  user: User;
  onSubmit: (data: UpdateUserFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}> = ({ user, onSubmit, onCancel, isSubmitting }) => {
  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateUserFormValues>({
    resolver: zodResolver(updateUserFormSchema),
    defaultValues: getUpdateUserFormDefaults(user),
  });

  useEffect(() => {
    reset(getUpdateUserFormDefaults(user));
  }, [user, reset]);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-h-[75vh] overflow-y-auto pr-1"
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="edit-name">Nombre de usuario</FieldLabel>
          <Input
            id="edit-name"
            placeholder="Ej. juan.perez"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          <FieldError errors={[errors.name]} />
        </Field>

        <Field>
          <FieldLabel htmlFor="edit-email">Correo electrónico</FieldLabel>
          <Input
            id="edit-email"
            type="email"
            placeholder="usuario@lubrillantas.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          <FieldError errors={[errors.email]} />
        </Field>

        <Field>
          <FieldLabel>Rol</FieldLabel>
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(val) => field.onChange(val as UserRole)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>{USER_ROLE_LABELS[field.value]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {USER_ROLES.map((role) => (
                    <SelectItem key={role} value={role}>
                      {USER_ROLE_LABELS[role]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[errors.role]} />
        </Field>

        <Field orientation="horizontal">
          <input
            id="edit-active"
            type="checkbox"
            className="size-4 accent-primary"
            {...register("active")}
          />
          <FieldLabel htmlFor="edit-active">Usuario activo</FieldLabel>
        </Field>

        <FormActions>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Actualizando..." : "Actualizar"}
          </Button>
          <Button variant="outline" type="button" onClick={onCancel}>
            Cancelar
          </Button>
        </FormActions>
      </FieldGroup>
    </form>
  );
};
