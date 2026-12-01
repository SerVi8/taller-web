import { z } from "zod";
import type { User } from "./user.types";

export const createUserFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nombre de usuario debe tener al menos 2 caracteres")
    .max(100, "El nombre no puede superar los 100 caracteres"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Ingresa un correo electrónico válido")
    .max(150, "El correo no puede superar los 150 caracteres"),
  password: z
    .string()
    .min(6, "La contraseña debe tener al menos 6 caracteres")
    .max(100, "La contraseña no puede superar los 100 caracteres"),
  role: z
    .string()
    .trim()
    .min(2, "Selecciona un rol válido")
    .max(50, "Selecciona un rol válido"),
  active: z.boolean(),
});

export const updateUserFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nombre de usuario debe tener al menos 2 caracteres")
    .max(100, "El nombre no puede superar los 100 caracteres"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Ingresa un correo electrónico válido")
    .max(150, "El correo no puede superar los 150 caracteres"),
  role: z
    .string()
    .trim()
    .min(2, "Selecciona un rol válido")
    .max(50, "Selecciona un rol válido"),
  active: z.boolean(),
});

export const changePasswordFormSchema = z
  .object({
    password: z
      .string()
      .min(6, "La contraseña debe tener al menos 6 caracteres")
      .max(100, "La contraseña no puede superar los 100 caracteres"),
    confirmPassword: z.string().min(1, "Confirma la nueva contraseña"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export type CreateUserFormValues = z.infer<typeof createUserFormSchema>;
export type UpdateUserFormValues = z.infer<typeof updateUserFormSchema>;
export type ChangePasswordFormValues = z.infer<typeof changePasswordFormSchema>;

export const getCreateUserFormDefaults = (): CreateUserFormValues => ({
  name: "",
  email: "",
  password: "",
  role: "mecanico",
  active: true,
});

export const getUpdateUserFormDefaults = (
  user?: User,
): UpdateUserFormValues => ({
  name: user?.name ?? "",
  email: user?.email ?? "",
  role: user?.role ?? "mecanico",
  active: user?.active ?? true,
});
