import { z } from "zod";
import type { Service } from "./service.types";

export const serviceFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nombre del servicio debe tener al menos 2 caracteres")
    .max(150, "El nombre no puede superar los 150 caracteres"),
  description: z
    .string()
    .trim()
    .max(500, "La descripción no puede superar los 500 caracteres"),
  defaultPrice: z
    .number({ message: "Ingresa un precio válido" })
    .min(0, "El precio no puede ser negativo"),
  active: z.boolean(),
});

export type ServiceFormValues = z.infer<typeof serviceFormSchema>;

export const getServiceFormDefaults = (
  service?: Service,
): ServiceFormValues => ({
  name: service?.name ?? "",
  description: service?.description ?? "",
  defaultPrice: service ? Number(service.defaultPrice ?? 0) : 0,
  active: service?.active ?? true,
});
