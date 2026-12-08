import type { FC } from "react";
import { format } from "date-fns";
import { MessageCircle, Printer, Wrench } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/utils";
import {
  isOrderClosed,
  WORK_ORDER_STATUS_LABELS,
  type WorkOrder,
} from "../model/order.types";
import {
  buildUnifiedOrderLines,
  isProformaStatus,
  printWorkOrderSheet,
} from "../utils/print-order-sheet";
import { buildOrderWhatsAppPayload } from "../utils/whatsapp-order-message";

interface OrderReportContentProps {
  order: WorkOrder;
}

export const OrderReportContent: FC<OrderReportContentProps> = ({ order }) => {
  const lines = buildUnifiedOrderLines(order);

  const servicesSubtotal = (order.services ?? []).reduce(
    (sum, s) => sum + Number(s.price ?? 0),
    0,
  );
  const itemsSubtotal = (order.items ?? []).reduce(
    (sum, i) => sum + Number(i.quantity ?? 0) * Number(i.unitPrice ?? 0),
    0,
  );
  const subtotal = servicesSubtotal + itemsSubtotal;
  const discount = Number(order.discount ?? 0);

  const isProforma = isProformaStatus(order.status);
  const docHeading = isProforma ? "PROFORMA / COTIZACIÓN" : "ORDEN DE TRABAJO";
  const statusLabel = WORK_ORDER_STATUS_LABELS[order.status] ?? order.status;

  const closedDate = order.deliveredAt
    ? format(new Date(order.deliveredAt), "dd/MM/yyyy HH:mm")
    : order.completedAt
      ? format(new Date(order.completedAt), "dd/MM/yyyy HH:mm")
      : null;

  const vehicleLabel =
    [order.vehicle?.model, order.vehicle?.year, order.vehicle?.color]
      .filter(Boolean)
      .join(" · ") || "—";

  return (
    <div className="rounded-xl border bg-card p-5 text-xs shadow-xs space-y-4">
      {/* Encabezado estilo Proforma Lubrillantas */}
      <div className="flex flex-wrap items-stretch justify-between gap-4 border-b-2 border-emerald-700 dark:border-emerald-500 pb-3">
        <div className="space-y-1">
          <h3 className="text-lg font-extrabold tracking-wide text-emerald-800 dark:text-emerald-400">
            LUBRILLANTAS SUCRE
          </h3>
          <p className="text-[11px] font-medium text-foreground/85">
            Alineado · Balanceado · Taller Mecánico · Venta y montaje de llantas
            · Cambio de aceite · Escaneado
          </p>
          <p className="text-[11px] text-muted-foreground">
            Av. Juana Azurduy (Barrio Magisterio) · Sucre, Bolivia
          </p>
        </div>

        <div className="min-w-48 overflow-hidden rounded-lg border border-emerald-700 dark:border-emerald-500/70 text-center">
          <div className="bg-emerald-700 px-3 py-1 text-[10px] font-bold tracking-wider text-white">
            {docHeading}
          </div>
          <div className="bg-emerald-500/10 px-3 py-1.5">
            <p className="font-mono text-sm font-extrabold">{order.code}</p>
            <p className="text-[11px] text-muted-foreground">
              Estado:{" "}
              <span className="font-medium text-foreground">{statusLabel}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Cuadrícula compacta Cliente y Vehículo */}
      <div className="overflow-x-auto rounded-md border">
        <table className="w-full border-collapse text-left text-xs">
          <tbody>
            <tr className="border-b bg-muted/50 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              <th className="border-r px-2.5 py-1">Cliente</th>
              <th className="border-r px-2.5 py-1">Teléfono</th>
              <th className="border-r px-2.5 py-1">Fecha Ingreso</th>
              <th className="px-2.5 py-1">
                {closedDate ? "Fecha Cierre" : "Ciudad"}
              </th>
            </tr>
            <tr className="border-b">
              <td className="border-r px-2.5 py-1.5 font-medium">
                {order.client?.name ?? "—"}
              </td>
              <td className="border-r px-2.5 py-1.5">
                {order.client?.phone ?? "—"}
              </td>
              <td className="border-r px-2.5 py-1.5">
                {format(new Date(order.openedAt), "dd/MM/yyyy HH:mm")}
              </td>
              <td className="px-2.5 py-1.5">{closedDate ?? "Sucre"}</td>
            </tr>
            <tr className="border-b bg-muted/50 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              <th className="border-r px-2.5 py-1">Vehículo</th>
              <th className="border-r px-2.5 py-1">Placa</th>
              <th className="border-r px-2.5 py-1">Kilometraje</th>
              <th className="px-2.5 py-1">Correo</th>
            </tr>
            <tr>
              <td className="border-r px-2.5 py-1.5">{vehicleLabel}</td>
              <td className="border-r px-2.5 py-1.5 font-mono font-bold">
                {order.vehicle?.plate ?? "—"}
              </td>
              <td className="border-r px-2.5 py-1.5">
                {order.mileageIn.toLocaleString("es-BO")} km
                {order.mileageOut !== null &&
                  ` → ${order.mileageOut.toLocaleString("es-BO")} km`}
              </td>
              <td className="px-2.5 py-1.5">{order.client?.email || "—"}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Motivo y Diagnóstico compactos */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        <div className="rounded-md border bg-muted/20 px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Motivo de Ingreso / Solicitud
          </p>
          <p className="mt-0.5 text-xs">{order.complaint || "—"}</p>
        </div>
        <div className="rounded-md border bg-muted/20 px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Diagnóstico Técnico
          </p>
          <p className="mt-0.5 text-xs">
            {order.diagnosis || "Pendiente / Según revisión en taller"}
          </p>
        </div>
      </div>

      {/* Tabla unificada de Servicios y Repuestos estilo Proforma */}
      <div className="overflow-x-auto rounded-md border">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="bg-emerald-800 text-[10px] font-semibold uppercase tracking-wide text-white">
            <tr>
              <th className="px-2.5 py-1.5 text-center w-9">#</th>
              <th className="px-2.5 py-1.5 w-24">Código</th>
              <th className="px-2.5 py-1.5">
                Descripción (Servicios y Repuestos)
              </th>
              <th className="px-2.5 py-1.5 text-center w-14">Cant.</th>
              {/* <th className="px-2.5 py-1.5 text-center w-16">Unid.</th> */}
              <th className="px-2.5 py-1.5 text-right w-24">P. Unit.</th>
              <th className="px-2.5 py-1.5 text-right w-24">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {lines.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-3 py-5 text-center text-muted-foreground"
                >
                  Sin servicios ni repuestos registrados en esta orden.
                </td>
              </tr>
            ) : (
              lines.map((line) => (
                <tr
                  key={`${line.kind}-${line.index}`}
                  className="even:bg-muted/20"
                >
                  <td className="px-2.5 py-1.5 text-center text-muted-foreground">
                    {line.index}
                  </td>
                  <td className="px-2.5 py-1.5 font-mono text-[11px] text-muted-foreground">
                    {line.code}
                  </td>
                  <td className="px-2.5 py-1.5">
                    <span className="font-medium">{line.title}</span>
                    {line.subtitle && (
                      <span className="text-muted-foreground">
                        {" "}
                        — {line.subtitle}
                      </span>
                    )}
                  </td>
                  <td className="px-2.5 py-1.5 text-center">{line.quantity}</td>
                  {/* <td className="px-2.5 py-1.5 text-center text-muted-foreground">
                    {line.unit}
                  </td> */}
                  <td className="px-2.5 py-1.5 text-right">
                    {formatMoney(line.unitPrice)}
                  </td>
                  <td className="px-2.5 py-1.5 text-right font-semibold">
                    {formatMoney(line.subtotal)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pie: Observaciones/Recomendaciones + Totales */}
      <div className="grid gap-3 sm:grid-cols-12 items-start">
        <div className="sm:col-span-7 rounded-md border bg-muted/15 p-2.5 space-y-1 text-[11px]">
          {order.observations && (
            <p>
              <span className="font-semibold">Observaciones: </span>
              {order.observations}
            </p>
          )}
          {order.recommendations && (
            <p>
              <span className="font-semibold">Recomendaciones: </span>
              {order.recommendations}
            </p>
          )}
          {!order.observations && !order.recommendations && (
            <p className="text-muted-foreground">
              {isProforma
                ? "Cotización sujeta a verificación física del vehículo en taller."
                : "Gracias por su preferencia. Conserve este comprobante para su historial de mantenimiento."}
            </p>
          )}
        </div>

        <div className="sm:col-span-5 overflow-hidden rounded-md border">
          <div className="divide-y text-xs">
            <div className="flex justify-between px-3 py-1.5 text-muted-foreground">
              <span>Subtotal mano de obra:</span>
              <span>{formatMoney(servicesSubtotal)}</span>
            </div>
            <div className="flex justify-between px-3 py-1.5 text-muted-foreground">
              <span>Subtotal repuestos:</span>
              <span>{formatMoney(itemsSubtotal)}</span>
            </div>
            {discount > 0 && (
              <>
                <div className="flex justify-between px-3 py-1.5 text-muted-foreground">
                  <span>Subtotal:</span>
                  <span>{formatMoney(subtotal)}</span>
                </div>
                <div className="flex justify-between px-3 py-1.5 text-rose-600 dark:text-rose-400">
                  <span>Descuento:</span>
                  <span>- {formatMoney(discount)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between bg-emerald-500/10 px-3 py-2 text-sm font-extrabold text-emerald-800 dark:text-emerald-400">
              <span>TOTAL (Bs.)</span>
              <span>{formatMoney(order.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface OrderReportModalProps {
  open: boolean;
  order?: WorkOrder;
  isLoading?: boolean;
  onClose: () => void;
  onOpenWorkspace?: (order: WorkOrder) => void;
}

export const OrderReportModal: FC<OrderReportModalProps> = ({
  open,
  order,
  isLoading = false,
  onClose,
  onOpenWorkspace,
}) => {
  const isEditable = order && !isOrderClosed(order.status);
  const whatsapp = order ? buildOrderWhatsAppPayload(order) : null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {order
              ? `${isProformaStatus(order.status) ? "Proforma" : "Orden de Trabajo"} · ${order.code}`
              : "Documento de Orden de Trabajo"}
          </DialogTitle>
          <DialogDescription>
            Vista previa en formato de una sola hoja lista para imprimir o
            guardar como PDF.
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <p className="py-10 text-center text-muted-foreground">
            Cargando detalles de la orden...
          </p>
        )}

        {order && (
          <div className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
            <OrderReportContent order={order} />

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              {whatsapp?.url && (
                <Button
                  type="button"
                  variant="outline"
                  className="border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400"
                  onClick={() =>
                    window.open(whatsapp.url!, "_blank", "noopener,noreferrer")
                  }
                >
                  <MessageCircle className="size-4" /> {whatsapp.label}
                </Button>
              )}
              <Button type="button" onClick={() => printWorkOrderSheet(order)}>
                <Printer className="size-4" /> Imprimir / Guardar PDF
              </Button>
              {isEditable && onOpenWorkspace && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    onClose();
                    onOpenWorkspace(order);
                  }}
                >
                  <Wrench className="size-4" /> Trabajar en esta orden
                </Button>
              )}
              <Button type="button" variant="secondary" onClick={onClose}>
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
