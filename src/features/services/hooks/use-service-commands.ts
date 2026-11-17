import { toastError, toastSuccess } from "@/lib/feedback/toast";
import { getApiErrorMessage } from "@/lib/http/get-api-error-message";
import type { ServiceFormValues } from "../model/service.schema";
import type { Service } from "../model/service.types";
import {
  useCreateService,
  useDeleteService,
  useUpdateService,
} from "./use-service-mutations";

export function useServiceCommands() {
  const createService = useCreateService();
  const updateService = useUpdateService();
  const deleteService = useDeleteService();

  const saveCreateService = async (values: ServiceFormValues) => {
    try {
      await createService.mutateAsync({
        name: values.name,
        description: values.description || null,
        defaultPrice: values.defaultPrice,
        active: values.active,
      });
      toastSuccess("Servicio creado correctamente.");
      return true;
    } catch (error) {
      toastError(
        getApiErrorMessage(error, "No se pudo crear el servicio."),
      );
      return false;
    }
  };

  const saveUpdateService = async (id: number, values: ServiceFormValues) => {
    try {
      await updateService.mutateAsync({
        id,
        data: {
          name: values.name,
          description: values.description || null,
          defaultPrice: values.defaultPrice,
          active: values.active,
        },
      });
      toastSuccess("Servicio actualizado correctamente.");
      return true;
    } catch (error) {
      toastError(
        getApiErrorMessage(error, "No se pudo actualizar el servicio."),
      );
      return false;
    }
  };

  const removeService = async (service: Service) => {
    try {
      await deleteService.mutateAsync(service.id);
      toastSuccess("Servicio desactivado correctamente.");
      return true;
    } catch (error) {
      toastError(
        getApiErrorMessage(error, "No se pudo desactivar el servicio."),
      );
      return false;
    }
  };

  return {
    saveCreateService,
    saveUpdateService,
    removeService,
    isSaving: createService.isPending || updateService.isPending,
    isDeleting: deleteService.isPending,
  };
}
