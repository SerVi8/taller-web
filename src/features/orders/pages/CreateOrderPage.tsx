import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Car, UserPlus } from "lucide-react";
import PageHeader from "@/components/common/PageHeader/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ClientModal } from "@/features/clients/components/ClientModal";
import { useClient } from "@/features/clients/hooks/use-client-queries";
import { useCreateClient } from "@/features/clients/hooks/use-client-mutations";
import type { ClientFormValues } from "@/features/clients/model/client.schema";
import { toastError, toastSuccess } from "@/lib/feedback/toast";
import { getApiErrorMessage } from "@/lib/http/get-api-error-message";
import {
  createOrderFormSchema,
  getCreateOrderDefaults,
  type CreateOrderFormValues,
} from "../model/order.schema";
import { useOrderCommands } from "../hooks/use-order-commands";
import { ClientPicker } from "../components/ClientPicker";
import { OrderProgressBar } from "../components/OrderProgressBar";
import { QuickAddVehicleModal } from "../components/QuickAddVehicleModal";

export const CreateOrderPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isAlignmentPreset = searchParams.get("preset") === "alignment";
  const presetClientId = Number(searchParams.get("clientId") || 0);
  const presetVehicleId = Number(searchParams.get("vehicleId") || 0);
  const { createOrder, isCreating } = useOrderCommands();
  const createClientMutation = useCreateClient();

  const [isNewClientModalOpen, setIsNewClientModalOpen] = useState(false);
  const [isAddVehicleModalOpen, setIsAddVehicleModalOpen] = useState(false);
  const [selectedClientLabel, setSelectedClientLabel] = useState<
    string | undefined
  >();

  const baseDefaults = getCreateOrderDefaults();
  const initialValues: CreateOrderFormValues = {
    ...baseDefaults,
    ...(presetClientId > 0 && { clientId: presetClientId }),
    ...(presetVehicleId > 0 && { vehicleId: presetVehicleId }),
    ...(isAlignmentPreset && {
      complaint: "Servicio de alineado y balanceado",
      services: [
        {
          title: "Alineado y Balanceado",
          description: "Servicio de alineación y balanceo",
          price: 120,
          complete: false,
        },
      ],
    }),
  };

  const form = useForm<CreateOrderFormValues>({
    resolver: zodResolver(createOrderFormSchema),
    defaultValues: initialValues,
  });

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = form;

  const clientId = useWatch({ control, name: "clientId" });
  const vehicleId = useWatch({ control, name: "vehicleId" });

  const clientDetailQuery = useClient(clientId > 0 ? clientId : undefined);
  const vehicles = clientDetailQuery.data?.vehicles ?? [];
  const selectedVehicle = vehicles.find((v) => v.id === vehicleId);

  const handleCreateNewClient = async (data: ClientFormValues) => {
    try {
      const createdClient = await createClientMutation.mutateAsync(data);
      toastSuccess("Cliente registrado correctamente.");
      setIsNewClientModalOpen(false);
      setSelectedClientLabel(`${createdClient.name} · ${createdClient.phone}`);
      setValue("clientId", createdClient.id, { shouldValidate: true });

      const firstVehicle = createdClient.vehicles?.[0];
      setValue("vehicleId", firstVehicle ? firstVehicle.id : 0, {
        shouldValidate: Boolean(firstVehicle),
      });
    } catch (error) {
      toastError(getApiErrorMessage(error, "No se pudo registrar el cliente."));
    }
  };

  const onSubmit = async (values: CreateOrderFormValues) => {
    const parsed = createOrderFormSchema.parse(values);
    const created = await createOrder({
      vehicleId: parsed.vehicleId,
      status: "diagnosis",
      mileageIn: parsed.mileageIn,
      complaint: parsed.complaint,
      observations: parsed.observations,
      services: parsed.services,
    });

    if (created) {
      navigate(`/admin/orders/${created.code}`);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nueva orden de trabajo"
        description="Paso 1: Selecciona el cliente, su vehículo y registra el motivo de ingreso para iniciar el flujo."
        action={
          <Button variant="outline" onClick={() => navigate("/admin/orders")}>
            <ArrowLeft className="size-4" /> Volver al listado
          </Button>
        }
      />

      <OrderProgressBar status="open" />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>1. Cliente y Vehículo</CardTitle>
            <CardDescription>
              Busca un cliente existente o registra uno nuevo con su vehículo
              sin salir de esta pantalla.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <Field data-invalid={Boolean(errors.clientId)}>
              <div className="flex items-center justify-between">
                <FieldLabel>Cliente *</FieldLabel>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="h-auto p-0 text-xs"
                  onClick={() => setIsNewClientModalOpen(true)}
                >
                  <UserPlus className="size-3.5" /> Nuevo cliente
                </Button>
              </div>
              <ClientPicker
                value={clientId > 0 ? clientId : undefined}
                selectedLabel={
                  selectedClientLabel ??
                  (clientDetailQuery.data
                    ? `${clientDetailQuery.data.name} · ${clientDetailQuery.data.phone}`
                    : undefined)
                }
                onChange={(client) => {
                  if (client) {
                    setSelectedClientLabel(`${client.name} · ${client.phone}`);
                    setValue("clientId", client.id, { shouldValidate: true });
                    setValue("vehicleId", 0);
                  } else {
                    setSelectedClientLabel(undefined);
                    setValue("clientId", 0);
                    setValue("vehicleId", 0);
                  }
                }}
              />
              {errors.clientId && <FieldError errors={[errors.clientId]} />}
            </Field>

            <Field data-invalid={Boolean(errors.vehicleId)}>
              <div className="flex items-center justify-between">
                <FieldLabel>Vehículo *</FieldLabel>
                {clientId > 0 && (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto p-0 text-xs"
                    onClick={() => setIsAddVehicleModalOpen(true)}
                  >
                    <Car className="size-3.5" /> Agregar vehículo al cliente
                  </Button>
                )}
              </div>

              <Select
                disabled={clientId <= 0 || clientDetailQuery.isLoading}
                value={vehicleId > 0 ? String(vehicleId) : ""}
                onValueChange={(val) =>
                  setValue("vehicleId", Number(val), { shouldValidate: true })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={
                      clientId <= 0
                        ? "Primero selecciona un cliente"
                        : clientDetailQuery.isLoading
                          ? "Cargando vehículos..."
                          : vehicles.length === 0
                            ? "Sin vehículos — haz clic en 'Agregar vehículo'"
                            : "Selecciona un vehículo"
                    }
                  >
                    {selectedVehicle
                      ? `${selectedVehicle.plate} · ${[selectedVehicle.model, selectedVehicle.year, selectedVehicle.color].filter(Boolean).join(" ") || "Sin modelo"}`
                      : undefined}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {vehicles.map((v) => (
                    <SelectItem key={v.id} value={String(v.id)}>
                      {v.plate} ·{" "}
                      {[v.model, v.year, v.color].filter(Boolean).join(" ") ||
                        "Sin detalles"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.vehicleId && <FieldError errors={[errors.vehicleId]} />}
            </Field>

            <Field data-invalid={Boolean(errors.mileageIn)}>
              <FieldLabel>Kilometraje de ingreso (km) *</FieldLabel>
              <Input
                type="number"
                min={0}
                placeholder="Ej. 85000"
                {...register("mileageIn", { valueAsNumber: true })}
              />
              {errors.mileageIn && <FieldError errors={[errors.mileageIn]} />}
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>2. Motivo de ingreso</CardTitle>
            <CardDescription>
              Describe el problema reportado por el cliente. En los siguientes
              pasos podrás registrar el diagnóstico, servicios y repuestos.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Field data-invalid={Boolean(errors.complaint)}>
              <FieldLabel>Motivo de ingreso / Falla reportada *</FieldLabel>
              <Textarea
                rows={3}
                placeholder="Describe el motivo por el que ingresa el vehículo..."
                {...register("complaint")}
              />
              {errors.complaint && <FieldError errors={[errors.complaint]} />}
            </Field>

            <Field data-invalid={Boolean(errors.observations)}>
              <FieldLabel>Observaciones de recepción (opcional)</FieldLabel>
              <Textarea
                rows={2}
                placeholder="Estado de carrocería, nivel de combustible, objetos de valor..."
                {...register("observations")}
              />
              {errors.observations && (
                <FieldError errors={[errors.observations]} />
              )}
            </Field>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/admin/orders")}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isCreating}>
            {isCreating ? "Creando orden..." : "Crear orden y continuar"}
          </Button>
        </div>
      </form>

      <ClientModal
        open={isNewClientModalOpen}
        onClose={() => setIsNewClientModalOpen(false)}
        onSubmit={handleCreateNewClient}
        isSubmitting={createClientMutation.isPending}
      />

      <QuickAddVehicleModal
        open={isAddVehicleModalOpen}
        client={clientDetailQuery.data}
        onClose={() => setIsAddVehicleModalOpen(false)}
        onVehicleCreated={(newVehicle) => {
          setValue("vehicleId", newVehicle.id, { shouldValidate: true });
        }}
      />
    </div>
  );
};
