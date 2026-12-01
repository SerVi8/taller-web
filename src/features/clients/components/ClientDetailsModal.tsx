import type { FC } from "react";
import { useNavigate } from "react-router-dom";
import { FileHeart } from "lucide-react";
import type { Client } from "../model/client.types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type Props = {
  open: boolean;
  client?: Client;
  isLoading?: boolean;
  onEdit?: (client: Client) => void;
  onClose: () => void;
};

export const ClientDetailsModal: FC<Props> = ({
  open,
  client,
  isLoading = false,
  onEdit,
  onClose,
}) => {
  const navigate = useNavigate();

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{client?.name ?? "Detalle del cliente"}</DialogTitle>
          <DialogDescription>
            Información de contacto y vehículos registrados.
          </DialogDescription>
        </DialogHeader>
        {isLoading && (
          <p className="py-8 text-center text-muted-foreground">
            Cargando información del cliente...
          </p>
        )}
        {client && (
          <div className="max-h-[65vh] space-y-5 overflow-y-auto">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted-foreground">Teléfono</dt>
                <dd>{client.phone}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">
                  Correo electrónico
                </dt>
                <dd>{client.email || "—"}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Estado</dt>
                <dd>{client.active ? "Activo" : "Inactivo"}</dd>
              </div>
            </dl>
            <section className="space-y-3">
              <h3 className="font-medium">
                Vehículos ({client.vehicles?.length ?? 0})
              </h3>
              {!client.vehicles?.length ? (
                <p className="text-sm text-muted-foreground">
                  Este cliente no tiene vehículos activos.
                </p>
              ) : (
                client.vehicles.map((vehicle) => (
                  <article
                    key={vehicle.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
                  >
                    <div>
                      <div className="font-mono font-semibold">
                        {vehicle.plate}
                      </div>
                      <div className="mt-0.5 text-sm text-muted-foreground">
                        {[vehicle.model, vehicle.year, vehicle.color]
                          .filter(Boolean)
                          .join(" · ") || "Sin detalles adicionales"}
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        onClose();
                        navigate(
                          `/admin/vehicles/${encodeURIComponent(vehicle.plate)}`,
                        );
                      }}
                    >
                      <FileHeart className="size-4 text-primary" /> Ficha clínica
                    </Button>
                  </article>
                ))
              )}
            </section>
            {onEdit && (
              <div className="flex justify-end">
                <Button onClick={() => onEdit(client)}>
                  Editar información
                </Button>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
