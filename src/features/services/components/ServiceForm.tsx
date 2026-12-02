import { useEffect, type FC } from "react";
import { useForm } from "react-hook-form";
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
import { Textarea } from "@/components/ui/textarea";
import {
  getServiceFormDefaults,
  serviceFormSchema,
  type ServiceFormValues,
} from "../model/service.schema";
import type { Service } from "../model/service.types";

type ServiceFormProps = {
  service?: Service;
  onSubmit: (data: ServiceFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
};

export const ServiceForm: FC<ServiceFormProps> = ({
  service,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const isEditing = Boolean(service);

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: getServiceFormDefaults(service),
  });

  useEffect(() => {
    reset(getServiceFormDefaults(service));
  }, [service, reset]);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-h-[75vh] overflow-y-auto pr-1"
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="service-name">Nombre del servicio *</FieldLabel>
          <Input
            id="service-name"
            placeholder="Ej. Cambio de aceite y filtro"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          <FieldError errors={[errors.name]} />
        </Field>

        <Field>
          <FieldLabel htmlFor="service-description">Descripción</FieldLabel>
          <Textarea
            id="service-description"
            rows={3}
            placeholder="Detalle opcional del servicio..."
            aria-invalid={Boolean(errors.description)}
            {...register("description")}
          />
          <FieldError errors={[errors.description]} />
        </Field>

        <Field>
          <FieldLabel htmlFor="service-price">Precio base (Bs) *</FieldLabel>
          <Input
            id="service-price"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            aria-invalid={Boolean(errors.defaultPrice)}
            {...register("defaultPrice", { valueAsNumber: true })}
          />
          <FieldError errors={[errors.defaultPrice]} />
        </Field>

        {isEditing && (
          <Field orientation="horizontal">
            <input
              id="service-active"
              type="checkbox"
              className="size-4 accent-primary"
              {...register("active")}
            />
            <FieldLabel htmlFor="service-active">Servicio activo</FieldLabel>
          </Field>
        )}

        <FormActions>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? isEditing
                ? "Actualizando..."
                : "Guardando..."
              : isEditing
                ? "Actualizar"
                : "Guardar"}
          </Button>
          <Button variant="outline" type="button" onClick={onCancel}>
            Cancelar
          </Button>
        </FormActions>
      </FieldGroup>
    </form>
  );
};
