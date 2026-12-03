import { useEffect, useState, type FC } from "react";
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
import { useRoles } from "@/features/roles/hooks/use-roles";
import {
  createUserFormSchema,
  getCreateUserFormDefaults,
  getUpdateUserFormDefaults,
  updateUserFormSchema,
  type CreateUserFormValues,
  type UpdateUserFormValues,
} from "../model/user.schema";
import {
  DEFAULT_USER_ROLES,
  formatRoleLabel,
  type User,
} from "../model/user.types";
import {
  InputGroup,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Eye, EyeOff } from "lucide-react";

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
  const rolesQuery = useRoles();
  const roleOptions =
    rolesQuery.data && rolesQuery.data.length > 0
      ? rolesQuery.data.map((r) => ({ key: r.key, label: r.name }))
      : DEFAULT_USER_ROLES.map((k) => ({ key: k, label: formatRoleLabel(k) }));

  if (user) {
    return (
      <EditUserForm
        user={user}
        roleOptions={roleOptions}
        onSubmit={onSubmitUpdate}
        onCancel={onCancel}
        isSubmitting={isSubmitting}
      />
    );
  }

  return (
    <CreateUserForm
      roleOptions={roleOptions}
      onSubmit={onSubmitCreate}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
    />
  );
};

const CreateUserForm: FC<{
  roleOptions: Array<{ key: string; label: string }>;
  onSubmit: (data: CreateUserFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}> = ({ roleOptions, onSubmit, onCancel, isSubmitting }) => {
  const [hidenPass, setHidenPass] = useState<boolean>(true);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserFormSchema),
    defaultValues: getCreateUserFormDefaults(),
  });

  const labelByKey = new Map(roleOptions.map((r) => [r.key, r.label]));

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-h-[75vh] overflow-y-auto pr-1"
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="name">Nombre de usuario *</FieldLabel>
          <Input
            id="name"
            placeholder="Ej. juan.perez"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          <FieldError errors={[errors.name]} />
        </Field>

        <Field>
          <FieldLabel htmlFor="email">Correo electrónico *</FieldLabel>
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
          <FieldLabel htmlFor="password">Contraseña *</FieldLabel>
          <InputGroup>
            <InputGroupInput
              id="password"
              type={hidenPass ? "password" : "text"}
              placeholder="Mínimo 6 caracteres"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
            <InputGroupButton
              size="icon-xs"
              className="mr-1"
              onClick={() => setHidenPass(!hidenPass)}
            >
              {hidenPass ? <EyeOff /> : <Eye />}
            </InputGroupButton>
          </InputGroup>
          <FieldError errors={[errors.password]} />
        </Field>

        <Field>
          <FieldLabel>Rol *</FieldLabel>
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(val) => field.onChange(val)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {formatRoleLabel(field.value, labelByKey)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {roleOptions.map((r) => (
                    <SelectItem key={r.key} value={r.key}>
                      {r.label}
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
  roleOptions: Array<{ key: string; label: string }>;
  onSubmit: (data: UpdateUserFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}> = ({ user, roleOptions, onSubmit, onCancel, isSubmitting }) => {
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

  const labelByKey = new Map(roleOptions.map((r) => [r.key, r.label]));

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-h-[75vh] overflow-y-auto pr-1"
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="edit-name">Nombre de usuario *</FieldLabel>
          <Input
            id="edit-name"
            placeholder="Ej. juan.perez"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          <FieldError errors={[errors.name]} />
        </Field>

        <Field>
          <FieldLabel htmlFor="edit-email">Correo electrónico *</FieldLabel>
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
          <FieldLabel>Rol *</FieldLabel>
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(val) => field.onChange(val)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {formatRoleLabel(field.value, labelByKey)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {roleOptions.map((r) => (
                    <SelectItem key={r.key} value={r.key}>
                      {r.label}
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
