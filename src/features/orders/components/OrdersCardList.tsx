import type { FC } from "react";
import { format } from "date-fns";
import { Calendar, Car, Eye, Gauge, User, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatMoney } from "@/lib/utils";
import type { WorkOrder } from "../model/order.types";
import { OrderStatusBadge } from "./OrderStatusBadge";

interface OrdersCardListProps {
  orders: WorkOrder[];
  onViewReport: (order: WorkOrder) => void;
  onOpenWorkspace: (order: WorkOrder) => void;
}

export const OrdersCardList: FC<OrdersCardListProps> = ({
  orders,
  onViewReport,
  onOpenWorkspace,
}) => {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {orders.map((order) => {
        const isFinal =
          order.status === "delivered" || order.status === "cancelled";
        const vehicleDetails = [
          order.vehicle?.model,
          order.vehicle?.year,
          order.vehicle?.color,
        ]
          .filter(Boolean)
          .join(" · ");

        return (
          <Card key={order.id} className="flex flex-col justify-between">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <button
                    type="button"
                    onClick={() => onOpenWorkspace(order)}
                    className="font-mono text-base font-bold text-primary hover:underline"
                  >
                    {order.code}
                  </button>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar className="size-3.5" />
                    <span>
                      {format(new Date(order.openedAt), "dd/MM/yyyy HH:mm")}
                    </span>
                  </div>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>
              <CardTitle className="sr-only">{order.code}</CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 text-sm">
              <div className="grid gap-2 rounded-lg border bg-muted/20 p-2.5 text-xs">
                <div className="flex items-center gap-2">
                  <User className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate font-medium">
                    {order.client?.name ?? "—"}
                  </span>
                  {order.client?.phone && (
                    <span className="shrink-0 text-muted-foreground">
                      · {order.client.phone}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Car className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="font-mono font-semibold">
                    {order.vehicle?.plate ?? "—"}
                  </span>
                  {vehicleDetails && (
                    <span className="truncate text-muted-foreground">
                      · {vehicleDetails}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Gauge className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    Ingreso: {order.mileageIn.toLocaleString("es-BO")} km
                    {order.mileageOut != null &&
                      ` · Salida: ${order.mileageOut.toLocaleString("es-BO")} km`}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Motivo / Falla
                </p>
                <p className="line-clamp-2 text-sm">{order.complaint}</p>
              </div>

              {order.diagnosis && (
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    Diagnóstico
                  </p>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {order.diagnosis}
                  </p>
                </div>
              )}
            </CardContent>

            <CardFooter className="flex items-center justify-between border-t pt-3">
              <div>
                <span className="block text-[11px] text-muted-foreground">
                  Total
                </span>
                <span className="text-base font-bold text-primary">
                  {formatMoney(order.total)}
                </span>
              </div>

              <div className="flex gap-1.5">
                <Button
                  size="sm"
                  variant="ghost"
                  title="Ver informe detallado"
                  onClick={() => onViewReport(order)}
                >
                  <Eye className="size-4" /> Informe
                </Button>
                <Button
                  size="sm"
                  variant={isFinal ? "outline" : "secondary"}
                  onClick={() => onOpenWorkspace(order)}
                >
                  <Wrench className="size-4" />{" "}
                  {isFinal
                    ? "Ver"
                    : order.status === "completed"
                      ? "Entregar"
                      : "Gestionar"}
                </Button>
              </div>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
};
