import type { FC } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ServiceFormValues } from "../model/service.schema";
import type { Service } from "../model/service.types";
import { ServiceForm } from "./ServiceForm";

type ServiceModalProps = {
  open: boolean;
  service?: Service;
  isLoadingService?: boolean;
  isSubmitting?: boolean;
  onSubmit: (data: ServiceFormValues) => Promise<void>;
  onClose: () => void;
};

export const ServiceModal: FC<ServiceModalProps> = ({
  open,
  service,
  isLoadingService = false,
  isSubmitting = false,
  onSubmit,
  onClose,
}) => {
  const isEditing = Boolean(service);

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
            {isEditing ? "Editar servicio" : "Nuevo servicio"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Modifica los datos, precio base o estado del servicio."
              : "Registra un nuevo servicio en el catálogo del taller."}
          </DialogDescription>
        </DialogHeader>
        {isLoadingService ? (
          <p className="py-8 text-center text-muted-foreground">
            Cargando información del servicio...
          </p>
        ) : (
          <ServiceForm
            service={service}
            onSubmit={onSubmit}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
