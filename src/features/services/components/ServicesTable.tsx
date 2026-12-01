import type { FC } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { DataTable } from "@/components/common/DataTable/DataTable";
import type { DataTableColumn } from "@/components/common/DataTable/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/utils";
import type { Service } from "../model/service.types";

type ServicesTableProps = {
  services: Service[];
  canManage?: boolean;
  onEdit: (service: Service) => void;
  onDelete: (service: Service) => void;
};

export const ServicesTable: FC<ServicesTableProps> = ({
  services,
  canManage = true,
  onEdit,
  onDelete,
}) => {
  const columns: DataTableColumn<Service>[] = [
    {
      key: "name",
      header: "Servicio",
    },
    {
      key: "description",
      header: "Descripción",
      render: (service) => (
        <span className="line-clamp-2 max-w-md text-muted-foreground">
          {service.description || "Sin descripción"}
        </span>
      ),
    },
    {
      key: "defaultPrice",
      header: "Precio base",
      render: (service) => formatMoney(service.defaultPrice),
    },
    {
      key: "active",
      header: "Estado",
      render: (service) => (
        <Badge variant={service.active ? "outline" : "destructive"}>
          {service.active ? "Activo" : "Inactivo"}
        </Badge>
      ),
    },
    ...(canManage
      ? [
          {
            key: "acciones",
            header: "",
            className: "w-24 text-right",
            render: (service: Service) => (
              <div className="flex justify-end gap-1">
                <Button
                  size="icon"
                  variant="secondary"
                  title="Editar servicio"
                  aria-label="Editar servicio"
                  onClick={() => onEdit(service)}
                >
                  <Pencil />
                </Button>
                {service.active && (
                  <Button
                    size="icon"
                    variant="destructive"
                    title="Desactivar servicio"
                    aria-label="Desactivar servicio"
                    onClick={() => onDelete(service)}
                  >
                    <Trash2 />
                  </Button>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <DataTable
      data={services}
      columns={columns}
      getRowKey={(service) => service.id}
    />
  );
};
