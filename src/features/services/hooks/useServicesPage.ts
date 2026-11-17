import { useCrudDialogs } from "@/hooks/use-crud-dialogs";
import { useListFilters } from "@/hooks/useListFilters";
import type { ServiceFormValues } from "../model/service.schema";
import type { Service } from "../model/service.types";
import { useServiceCommands } from "./use-service-commands";
import { useService, useServices } from "./use-service-queries";

export function useServicesPage() {
  const list = useListFilters();
  const dialogs = useCrudDialogs<Service>();

  const servicesQuery = useServices(list.filters);
  const needsDetail = dialogs.dialog.type === "edit";
  const detailQuery = useService(needsDetail ? dialogs.item?.id : undefined);

  const {
    saveCreateService,
    saveUpdateService,
    removeService,
    isSaving,
    isDeleting,
  } = useServiceCommands();

  const handleSubmit = async (data: ServiceFormValues) => {
    if (dialogs.dialog.type === "edit") {
      if (await saveUpdateService(dialogs.dialog.item.id, data)) {
        dialogs.close();
      }
      return;
    }

    if (await saveCreateService(data)) {
      dialogs.close();
    }
  };

  const handleDelete = async () => {
    if (dialogs.dialog.type !== "delete") return;
    if (await removeService(dialogs.dialog.item)) {
      dialogs.close();
    }
  };

  return {
    list,
    dialogs,
    servicesQuery,
    detailQuery,
    isSaving,
    isDeleting,
    handleSubmit,
    handleDelete,
  };
}
