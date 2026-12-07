import { useState, type FC } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Ban,
  Car,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  MessageCircle,
  PauseCircle,
  Pencil,
  Play,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Stethoscope,
  Trash2,
  X,
} from "lucide-react";
import PageHeader from "@/components/common/PageHeader/PageHeader";
import { LoadingState } from "@/components/common/LoadingState/LoadingState";
import { ErrorState } from "@/components/common/ErrorState/ErrorState";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { ProductPicker } from "@/features/inventory/components/ProductPicker";
import { ServicePicker } from "@/features/services/components/ServicePicker";
import { formatMoney } from "@/lib/utils";
import { getApiErrorMessage } from "@/lib/http/get-api-error-message";
import { useOrder } from "../hooks/use-order-queries";
import { useOrderCommands } from "../hooks/use-order-commands";
import {
  isOrderClosed,
  type UpdateWorkOrderInput,
  type WorkOrder,
  type WorkOrderProductItem,
  type WorkOrderServiceItem,
} from "../model/order.types";
import { OrderStatusBadge } from "../components/OrderStatusBadge";
import { OrderProgressBar } from "../components/OrderProgressBar";
import {
  OrderReportContent,
  OrderReportModal,
} from "../components/OrderReportModal";
import { printWorkOrderSheet } from "../utils/print-order-sheet";
import { buildOrderWhatsAppPayload } from "../utils/whatsapp-order-message";
import {
  CancelOrderModal,
  CompleteOrderModal,
  TransitionNoteModal,
} from "../components/OrderStatusModals";
import { OrderStatusTimeline } from "../components/OrderStatusTimeline";

type PendingTransitionAction =
  | "diagnose"
  | "return_diagnosis"
  | "quote"
  | "re_quote"
  | "start"
  | "resume"
  | "wait_parts"
  | "deliver";

const TRANSITION_MODAL_CONFIG: Record<
  PendingTransitionAction,
  {
    title: string;
    description: string;
    noteLabel: string;
    notePlaceholder: string;
    confirmLabel: string;
    requireNote?: boolean;
  }
> = {
  diagnose: {
    title: "Pasar a etapa de diagnóstico",
    description:
      "El vehículo ingresará a revisión técnica para identificar fallas y requerimientos.",
    noteLabel: "Observación inicial (opcional)",
    notePlaceholder: "Ej. Asignado a revisión de tren delantero...",
    confirmLabel: "Pasar a diagnóstico",
  },
  return_diagnosis: {
    title: "Volver a etapa de diagnóstico",
    description:
      "La orden regresará a diagnóstico para ajustar la evaluación técnica o el presupuesto.",
    noteLabel: "Motivo del ajuste (opcional)",
    notePlaceholder: "Ej. El cliente solicitó revisar otro ruido adicional...",
    confirmLabel: "Volver a diagnóstico",
  },
  quote: {
    title: "Enviar a presupuesto por aprobar",
    description:
      "La orden quedará pendiente de aprobación del cliente antes de iniciar la reparación.",
    noteLabel: "Nota del presupuesto (opcional)",
    notePlaceholder: "Ej. Proforma enviada por WhatsApp al cliente...",
    confirmLabel: "Pasar a presupuesto",
  },
  re_quote: {
    title: "Actualizar presupuesto con el cliente",
    description:
      "Pausa la ejecución hasta que el cliente apruebe los cambios o repuestos adicionales.",
    noteLabel: "Motivo del ajuste de presupuesto (opcional)",
    notePlaceholder: "Ej. Se detectó desgaste adicional en discos de freno...",
    confirmLabel: "Solicitar nueva aprobación",
  },
  start: {
    title: "Aprobar presupuesto e iniciar trabajo",
    description:
      "Registra la conformidad del cliente para comenzar los trabajos en el taller.",
    noteLabel: "Detalle de aprobación (opcional)",
    notePlaceholder:
      "Ej. Cliente aprobó presupuesto presencialmente / por WhatsApp...",
    confirmLabel: "Aprobar e iniciar",
  },
  resume: {
    title: "Reanudar trabajo en taller",
    description:
      "Los repuestos ya están disponibles y se retoma la ejecución de la orden.",
    noteLabel: "Nota de reanudación (opcional)",
    notePlaceholder: "Ej. Llegaron los repuestos solicitados, se retoma...",
    confirmLabel: "Reanudar trabajo",
  },
  wait_parts: {
    title: "Pausar por espera de repuestos",
    description:
      "Indica qué repuesto o insumo falta para dejar constancia en el historial de la orden.",
    noteLabel: "Repuestos pendientes",
    notePlaceholder: "Ej. Esperando pastillas de freno traseras...",
    confirmLabel: "Pausar orden",
    requireNote: true,
  },
  deliver: {
    title: "Registrar entrega del vehículo",
    description:
      "Confirma que el propietario retiró el vehículo conforme, cerrando el ciclo de la orden.",
    noteLabel: "Nota de entrega (opcional)",
    notePlaceholder: "Ej. Vehículo entregado conforme al titular...",
    confirmLabel: "Confirmar entrega",
  },
};

export const OrderWorkspacePage = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();

  const orderQuery = useOrder(code);
  const commands = useOrderCommands();
  const { can } = usePermissions();
  const canCancel = can("orders.cancel");
  const canDiscount = can("orders.discount");

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [pendingTransition, setPendingTransition] =
    useState<PendingTransitionAction | null>(null);

  // Estado para agregar nuevo servicio
  const [srvServiceId, setSrvServiceId] = useState<number | null>(null);
  const [srvTitle, setSrvTitle] = useState("");
  const [srvDesc, setSrvDesc] = useState("");
  const [srvPrice, setSrvPrice] = useState("");

  // Estado para editar servicio existente
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [editSrvTitle, setEditSrvTitle] = useState("");
  const [editSrvDesc, setEditSrvDesc] = useState("");
  const [editSrvPrice, setEditSrvPrice] = useState("");

  // Estado para agregar nuevo ítem/repuesto
  const [newItemProductId, setNewItemProductId] = useState<
    number | undefined
  >();
  const [newItemQty, setNewItemQty] = useState("1");
  const [newItemPrice, setNewItemPrice] = useState("");

  // Estado para editar ítem existente
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [editItemQty, setEditItemQty] = useState("");
  const [editItemPrice, setEditItemPrice] = useState("");

  const order = orderQuery.data;

  if (orderQuery.isLoading) {
    return <LoadingState message="Cargando orden de trabajo..." />;
  }

  if (orderQuery.isError || !order) {
    return (
      <ErrorState
        title="No se pudo cargar la orden de trabajo"
        message={getApiErrorMessage(
          orderQuery.error,
          "La orden solicitada no existe o no se pudo cargar.",
        )}
        onRetry={() => orderQuery.refetch()}
      />
    );
  }

  const isClosed = isOrderClosed(order.status);

  const services = order.services ?? [];
  const items = order.items ?? [];

  const isTransitionSubmitting =
    commands.isDiagnosing ||
    commands.isQuoting ||
    commands.isStarting ||
    commands.isWaitingParts ||
    commands.isDelivering;

  const handleConfirmTransition = async (note: string | null) => {
    if (!pendingTransition) return;
    let ok = false;

    switch (pendingTransition) {
      case "diagnose":
      case "return_diagnosis":
        ok = await commands.diagnoseOrder(order.id, note);
        break;
      case "quote":
      case "re_quote":
        ok = await commands.quoteOrder(order.id, note);
        break;
      case "start":
      case "resume":
        ok = await commands.startOrder(order.id, note);
        break;
      case "wait_parts":
        ok = await commands.waitPartsOrder(order.id, note);
        break;
      case "deliver":
        ok = await commands.deliverOrder(order.id, note);
        break;
    }

    if (ok) {
      setPendingTransition(null);
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvDesc.trim()) return;
    const ok = await commands.addService(order.id, {
      serviceId: srvServiceId,
      title: srvTitle.trim() || null,
      description: srvDesc.trim(),
      price: Number(srvPrice) || 0,
      complete: false,
    });
    if (ok) {
      setSrvServiceId(null);
      setSrvTitle("");
      setSrvDesc("");
      setSrvPrice("");
    }
  };

  const startEditService = (srv: WorkOrderServiceItem) => {
    setEditingServiceId(srv.id);
    setEditSrvTitle(srv.title ?? "");
    setEditSrvDesc(srv.description);
    setEditSrvPrice(String(Number(srv.price)));
  };

  const handleSaveEditService = async (serviceId: number) => {
    if (!editSrvDesc.trim()) return;
    const ok = await commands.updateService(order.id, serviceId, {
      description: editSrvDesc.trim(),
      price: Number(editSrvPrice) || 0,
    });
    if (ok) setEditingServiceId(null);
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemProductId) return;
    const qty = Number(newItemQty);
    if (!qty || qty <= 0) return;

    const ok = await commands.addItem(order.id, {
      productId: newItemProductId,
      quantity: qty,
      ...(newItemPrice !== "" && { unitPrice: Number(newItemPrice) }),
    });
    if (ok) {
      setNewItemProductId(undefined);
      setNewItemQty("1");
      setNewItemPrice("");
    }
  };

  const startEditItem = (item: WorkOrderProductItem) => {
    setEditingItemId(item.id);
    setEditItemQty(String(Number(item.quantity)));
    setEditItemPrice(String(Number(item.unitPrice)));
  };

  const handleSaveEditItem = async (itemId: number) => {
    const qty = Number(editItemQty);
    if (!qty || qty <= 0) return;
    const ok = await commands.updateItem(order.id, itemId, {
      quantity: qty,
      unitPrice: Number(editItemPrice) || 0,
    });
    if (ok) setEditingItemId(null);
  };

  const modalConfig = pendingTransition
    ? TRANSITION_MODAL_CONFIG[pendingTransition]
    : null;
  const whatsapp = buildOrderWhatsAppPayload(order);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Orden ${order.code}`}
        description={`${order.vehicle?.plate ?? ""} · ${order.client?.name ?? ""}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => navigate("/admin/orders")}>
              <ArrowLeft className="size-4" /> Volver
            </Button>

            <Button
              variant="outline"
              onClick={() => setIsReportModalOpen(true)}
            >
              <FileText className="size-4" /> Vista PDF / Proforma
            </Button>

            {whatsapp.url ? (
              <Button
                variant="outline"
                className="border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400"
                onClick={() =>
                  window.open(whatsapp.url!, "_blank", "noopener,noreferrer")
                }
              >
                <MessageCircle className="size-4" /> {whatsapp.label}
              </Button>
            ) : (
              <Button
                variant="outline"
                disabled
                title="El cliente no tiene un número de teléfono válido para WhatsApp"
              >
                <MessageCircle className="size-4" /> Sin teléfono
              </Button>
            )}

            {order.status === "open" && (
              <>
                <Button
                  variant="secondary"
                  disabled={isTransitionSubmitting}
                  onClick={() => setPendingTransition("start")}
                >
                  <Play className="size-4" /> Iniciar directo
                </Button>
                <Button
                  disabled={isTransitionSubmitting}
                  onClick={() => setPendingTransition("diagnose")}
                >
                  <Stethoscope className="size-4" /> Pasar a diagnóstico
                </Button>
              </>
            )}

            {order.status === "diagnosis" && (
              <>
                <Button
                  variant="secondary"
                  disabled={isTransitionSubmitting}
                  onClick={() => setPendingTransition("start")}
                >
                  <Play className="size-4" /> Iniciar trabajo
                </Button>
                <Button
                  disabled={isTransitionSubmitting}
                  onClick={() => setPendingTransition("quote")}
                >
                  <ArrowRight className="size-4" /> Pasar a presupuesto
                </Button>
              </>
            )}

            {order.status === "pending_approval" && (
              <>
                <Button
                  variant="outline"
                  disabled={isTransitionSubmitting}
                  onClick={() => setPendingTransition("return_diagnosis")}
                >
                  <RotateCcw className="size-4" /> Volver a diagnóstico
                </Button>
                <Button
                  disabled={isTransitionSubmitting}
                  onClick={() => setPendingTransition("start")}
                >
                  <ClipboardCheck className="size-4" /> Aprobar e iniciar
                  trabajo
                </Button>
              </>
            )}

            {order.status === "in_progress" && (
              <>
                <Button
                  variant="outline"
                  disabled={isTransitionSubmitting}
                  onClick={() => setPendingTransition("wait_parts")}
                >
                  <PauseCircle className="size-4" /> Esperando repuestos
                </Button>
                <Button onClick={() => setIsCompleteModalOpen(true)}>
                  <CheckCircle2 className="size-4" /> Marcar terminado
                </Button>
              </>
            )}

            {order.status === "waiting_parts" && (
              <>
                <Button
                  variant="outline"
                  disabled={isTransitionSubmitting}
                  onClick={() => setPendingTransition("re_quote")}
                >
                  <RotateCcw className="size-4" /> Ajustar presupuesto
                </Button>
                <Button
                  disabled={isTransitionSubmitting}
                  onClick={() => setPendingTransition("resume")}
                >
                  <Play className="size-4" /> Reanudar trabajo
                </Button>
              </>
            )}

            {order.status === "completed" && (
              <Button
                disabled={isTransitionSubmitting}
                onClick={() => setPendingTransition("deliver")}
              >
                <Car className="size-4" /> Registrar entrega al cliente
              </Button>
            )}

            {!isClosed && canCancel && (
              <Button
                variant="destructive"
                onClick={() => setIsCancelModalOpen(true)}
              >
                <Ban className="size-4" /> Cancelar
              </Button>
            )}
          </div>
        }
      />

      <OrderProgressBar status={order.status} />

      {/* Si la orden ya está terminada, entregada o cancelada, se muestra en formato Informe */}
      {isClosed ? (
        <div className="space-y-4">
          {order.status === "completed" && (
            <Card size="sm" className="border-emerald-500/40 bg-emerald-500/5">
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm">
                  <span className="font-semibold">
                    Etapa 5 · Trabajo terminado:
                  </span>{" "}
                  El vehículo está listo en taller. Cuando el cliente lo retire,
                  registra la entrega para completar el historial.
                </p>
                <div className="flex flex-wrap gap-2">
                  {whatsapp.url && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400"
                      onClick={() =>
                        window.open(
                          whatsapp.url!,
                          "_blank",
                          "noopener,noreferrer",
                        )
                      }
                    >
                      <MessageCircle className="size-4" /> Avisar por WhatsApp
                    </Button>
                  )}
                  <Button
                    size="sm"
                    disabled={isTransitionSubmitting}
                    onClick={() => setPendingTransition("deliver")}
                  >
                    <Car className="size-4" /> Registrar entrega al cliente
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Informe de Orden de Trabajo</CardTitle>
                <CardDescription>
                  {order.status === "completed" &&
                    "Trabajo concluido en taller y pendiente de retiro por el cliente."}
                  {order.status === "delivered" &&
                    "Orden finalizada y vehículo entregado al propietario."}
                  {order.status === "cancelled" &&
                    "Esta orden fue cancelada y no admite modificaciones."}
                </CardDescription>
              </div>
              <Button
                variant="outline"
                onClick={() => printWorkOrderSheet(order)}
              >
                <Printer className="size-4" /> Imprimir / PDF
              </Button>
            </CardHeader>
            <CardContent>
              <OrderReportContent order={order} />
            </CardContent>
          </Card>

          <OrderStatusTimeline history={order.statusHistory ?? []} />
        </div>
      ) : (
        <>
          {/* Resumen superior del vehículo, cliente y estado */}
          <Card size="sm">
            <CardContent className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div>
                  <span className="text-muted-foreground">Estado: </span>
                  <OrderStatusBadge status={order.status} />
                </div>
                <div>
                  <span className="text-muted-foreground">Cliente: </span>
                  <span className="font-medium">
                    {order.client?.name} ({order.client?.phone})
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Vehículo: </span>
                  {order.vehicle?.plate ? (
                    <button
                      type="button"
                      title="Ver ficha clínica del vehículo"
                      onClick={() =>
                        navigate(
                          `/admin/vehicles/${encodeURIComponent(order.vehicle!.plate)}`,
                        )
                      }
                      className="font-mono font-semibold text-primary hover:underline"
                    >
                      {order.vehicle.plate}
                    </button>
                  ) : null}{" "}
                  <span>
                    {[order.vehicle?.model, order.vehicle?.year]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Km ingreso: </span>
                  <span className="font-medium">
                    {order.mileageIn.toLocaleString("es-BO")} km
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-muted-foreground block">
                  Total acumulado
                </span>
                <span className="text-xl font-bold text-primary">
                  {formatMoney(order.total)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Guía de la etapa actual */}
          <Card
            size="sm"
            className={
              order.status === "waiting_parts"
                ? "border-orange-500/40 bg-orange-500/5"
                : "border-primary/30 bg-primary/5"
            }
          >
            <CardContent className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm">
                {order.status === "open" && (
                  <p>
                    <span className="font-semibold">Etapa 1 · Recepción:</span>{" "}
                    Orden registrada. Pasa a <strong>Diagnóstico</strong> para
                    evaluar el vehículo o inicia directo si el servicio ya está
                    acordado.
                  </p>
                )}
                {order.status === "diagnosis" && (
                  <p>
                    <span className="font-semibold">
                      Etapa 2 · Diagnóstico:
                    </span>{" "}
                    Registra el diagnóstico técnico y observaciones, luego pasa
                    a <strong>Presupuesto</strong>.
                  </p>
                )}
                {order.status === "pending_approval" && (
                  <p>
                    <span className="font-semibold">
                      Etapa 3 · Presupuesto y aprobación:
                    </span>{" "}
                    Agrega servicios y repuestos. El{" "}
                    <strong>cliente debe aprobar</strong> antes de iniciar, o
                    puedes regresar a diagnóstico para ajustar.
                  </p>
                )}
                {order.status === "in_progress" && (
                  <p>
                    <span className="font-semibold">Etapa 4 · En taller:</span>{" "}
                    Marca los servicios conforme se realicen, pausa si faltan
                    repuestos o marca la orden como terminada al finalizar.
                  </p>
                )}
                {order.status === "waiting_parts" && (
                  <p>
                    <span className="font-semibold">
                      Etapa 4 · En espera de repuestos:
                    </span>{" "}
                    El trabajo está pausado temporalmente. Reanuda cuando
                    lleguen los insumos o ajusta el presupuesto con el cliente.
                  </p>
                )}
              </div>

              {order.status === "open" && (
                <Button
                  size="sm"
                  disabled={isTransitionSubmitting}
                  onClick={() => setPendingTransition("diagnose")}
                >
                  <Stethoscope className="size-4" /> Pasar a diagnóstico
                </Button>
              )}
              {order.status === "diagnosis" && (
                <Button
                  size="sm"
                  disabled={isTransitionSubmitting}
                  onClick={() => setPendingTransition("quote")}
                >
                  <ArrowRight className="size-4" /> Pasar a presupuesto
                </Button>
              )}
              {order.status === "pending_approval" && (
                <Button
                  size="sm"
                  disabled={isTransitionSubmitting}
                  onClick={() => setPendingTransition("start")}
                >
                  <Play className="size-4" /> Cliente aprobó · Iniciar trabajo
                </Button>
              )}
              {order.status === "in_progress" && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isTransitionSubmitting}
                    onClick={() => setPendingTransition("re_quote")}
                  >
                    <RotateCcw className="size-4" /> Re-presupuestar
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setIsCompleteModalOpen(true)}
                  >
                    <CheckCircle2 className="size-4" /> Marcar terminado
                  </Button>
                </div>
              )}
              {order.status === "waiting_parts" && (
                <Button
                  size="sm"
                  disabled={isTransitionSubmitting}
                  onClick={() => setPendingTransition("resume")}
                >
                  <Play className="size-4" /> Reanudar trabajo
                </Button>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Columna izquierda: Servicios e Ítems */}
            <div className="space-y-6 lg:col-span-7">
              {/* Tarjeta de Servicios */}
              <Card>
                <CardHeader>
                  <CardTitle>Servicios y Mano de Obra</CardTitle>
                  <CardDescription>
                    Agrega, marca como completados o edita los trabajos
                    realizados.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <form
                    onSubmit={handleAddService}
                    className="grid grid-cols-12 items-end gap-2 rounded-lg border bg-muted/20 p-3"
                  >
                    <div className="col-span-12">
                      <Field>
                        <FieldLabel>
                          Servicio del catálogo (opcional)
                        </FieldLabel>
                        <ServicePicker
                          value={srvServiceId}
                          onChange={(service) => {
                            if (service) {
                              setSrvServiceId(service.id);
                              setSrvTitle(service.name);
                              setSrvDesc(service.description || service.name);
                              setSrvPrice(String(Number(service.defaultPrice)));
                            } else {
                              setSrvServiceId(null);
                              setSrvTitle("");
                              setSrvDesc("");
                              setSrvPrice("");
                            }
                          }}
                        />
                      </Field>
                    </div>
                    <div className="col-span-12 sm:col-span-3">
                      <Field>
                        <FieldLabel>Servicio</FieldLabel>
                        <Input
                          value={srvTitle}
                          readOnly
                          tabIndex={-1}
                          className="cursor-default bg-muted/60 text-muted-foreground"
                          placeholder="Personalizado"
                        />
                      </Field>
                    </div>
                    <div className="col-span-12 sm:col-span-5">
                      <Field>
                        <FieldLabel>Descripción *</FieldLabel>
                        <Input
                          value={srvDesc}
                          onChange={(e) => setSrvDesc(e.target.value)}
                          placeholder="Descripción del servicio..."
                          required
                        />
                      </Field>
                    </div>
                    <div className="col-span-8 sm:col-span-3">
                      <Field>
                        <FieldLabel>Precio (Bs.)</FieldLabel>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={srvPrice}
                          onChange={(e) => setSrvPrice(e.target.value)}
                          placeholder="0.00"
                        />
                      </Field>
                    </div>
                    <div className="col-span-4 sm:col-span-1 flex justify-end">
                      <Button
                        type="submit"
                        size="icon"
                        disabled={commands.isAddingService}
                        title="Agregar servicio"
                      >
                        <Plus className="size-4" />
                      </Button>
                    </div>
                  </form>

                  {services.length === 0 ? (
                    <p className="py-4 text-center text-sm text-muted-foreground">
                      Sin servicios registrados en esta orden.
                    </p>
                  ) : (
                    <div className="divide-y rounded-lg border">
                      {services.map((srv) => {
                        const isEditing = editingServiceId === srv.id;
                        return (
                          <div
                            key={srv.id}
                            className="flex flex-wrap items-center justify-between gap-3 p-3"
                          >
                            {isEditing ? (
                              <div className="grid w-full grid-cols-12 items-center gap-2">
                                <div className="col-span-12 sm:col-span-3">
                                  <Input
                                    value={editSrvTitle}
                                    readOnly
                                    tabIndex={-1}
                                    className="cursor-default bg-muted/60 text-muted-foreground"
                                    placeholder="Personalizado"
                                  />
                                </div>
                                <div className="col-span-12 sm:col-span-5">
                                  <Input
                                    value={editSrvDesc}
                                    onChange={(e) =>
                                      setEditSrvDesc(e.target.value)
                                    }
                                    placeholder="Descripción"
                                  />
                                </div>
                                <div className="col-span-8 sm:col-span-2">
                                  <Input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={editSrvPrice}
                                    onChange={(e) =>
                                      setEditSrvPrice(e.target.value)
                                    }
                                  />
                                </div>
                                <div className="col-span-4 sm:col-span-2 flex justify-end gap-1">
                                  <Button
                                    type="button"
                                    size="icon"
                                    onClick={() =>
                                      handleSaveEditService(srv.id)
                                    }
                                    disabled={commands.isUpdatingService}
                                  >
                                    <Save className="size-4" />
                                  </Button>
                                  <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => setEditingServiceId(null)}
                                  >
                                    <X className="size-4" />
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="flex items-start gap-3">
                                  {order.status === "in_progress" && (
                                    <Checkbox
                                      checked={srv.complete}
                                      onCheckedChange={(checked) =>
                                        commands.updateService(
                                          order.id,
                                          srv.id,
                                          {
                                            complete: Boolean(checked),
                                          },
                                        )
                                      }
                                      className="mt-1"
                                    />
                                  )}
                                  <div>
                                    {srv.title && (
                                      <p className="font-medium leading-tight">
                                        {srv.title}
                                      </p>
                                    )}
                                    <p
                                      className={
                                        srv.complete
                                          ? "text-sm line-through text-muted-foreground"
                                          : "text-sm"
                                      }
                                    >
                                      {srv.description}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <span className="font-medium">
                                    {formatMoney(srv.price)}
                                  </span>
                                  <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => startEditService(srv)}
                                  >
                                    <Pencil className="size-4" />
                                  </Button>
                                  <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    disabled={commands.isRemovingService}
                                    onClick={() =>
                                      commands.removeService(order.id, srv.id)
                                    }
                                  >
                                    <Trash2 className="size-4 text-destructive" />
                                  </Button>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Tarjeta de Repuestos / Ítems */}
              <Card>
                <CardHeader>
                  <CardTitle>Repuestos e Insumos (Inventario)</CardTitle>
                  <CardDescription>
                    Al agregar, editar o eliminar productos se registra el
                    movimiento de stock automáticamente.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <form
                    onSubmit={handleAddItem}
                    className="grid grid-cols-12 items-end gap-2 rounded-lg border bg-muted/20 p-3"
                  >
                    <div className="col-span-12 sm:col-span-6">
                      <Field>
                        <FieldLabel>Producto *</FieldLabel>
                        <ProductPicker
                          value={newItemProductId}
                          onChange={(prod) => {
                            setNewItemProductId(prod.id);
                            setNewItemPrice(String(Number(prod.salePrice)));
                          }}
                        />
                      </Field>
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <Field>
                        <FieldLabel>Cant. *</FieldLabel>
                        <Input
                          type="number"
                          min="1"
                          step="1"
                          value={newItemQty}
                          onChange={(e) => setNewItemQty(e.target.value)}
                          required
                        />
                      </Field>
                    </div>
                    <div className="col-span-5 sm:col-span-3">
                      <Field>
                        <FieldLabel>P. Unit. (Bs.)</FieldLabel>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={newItemPrice}
                          onChange={(e) => setNewItemPrice(e.target.value)}
                          placeholder="0.00"
                        />
                      </Field>
                    </div>
                    <div className="col-span-3 sm:col-span-1 flex justify-end">
                      <Button
                        type="submit"
                        size="icon"
                        disabled={!newItemProductId || commands.isAddingItem}
                        title="Agregar producto"
                      >
                        <Plus className="size-4" />
                      </Button>
                    </div>
                  </form>

                  {items.length === 0 ? (
                    <p className="py-4 text-center text-sm text-muted-foreground">
                      Sin repuestos asignados a esta orden.
                    </p>
                  ) : (
                    <div className="divide-y rounded-lg border">
                      {items.map((item) => {
                        const isEditing = editingItemId === item.id;
                        const lineSubtotal =
                          Number(item.quantity ?? 0) *
                          Number(item.unitPrice ?? 0);

                        return (
                          <div
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-3 p-3"
                          >
                            <div className="min-w-44 flex-1">
                              <p className="font-medium">
                                {item.product?.name ??
                                  `Producto #${item.productId}`}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {item.product?.sku
                                  ? `SKU: ${item.product.sku} · `
                                  : ""}
                                {Number(item.quantity)}{" "}
                                {/* {item.product?.unit || "unid."} */} ×{" "}
                                {formatMoney(item.unitPrice)}
                              </p>
                            </div>

                            {isEditing ? (
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  min="1"
                                  step="1"
                                  value={editItemQty}
                                  onChange={(e) =>
                                    setEditItemQty(e.target.value)
                                  }
                                  className="w-20"
                                  title="Cantidad"
                                />
                                <Input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={editItemPrice}
                                  onChange={(e) =>
                                    setEditItemPrice(e.target.value)
                                  }
                                  className="w-28"
                                  title="Precio unitario"
                                />
                                <Button
                                  type="button"
                                  size="icon"
                                  disabled={commands.isUpdatingItem}
                                  onClick={() => handleSaveEditItem(item.id)}
                                >
                                  <Save className="size-4" />
                                </Button>
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => setEditingItemId(null)}
                                >
                                  <X className="size-4" />
                                </Button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="font-medium">
                                  {formatMoney(lineSubtotal)}
                                </span>
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => startEditItem(item)}
                                >
                                  <Pencil className="size-4" />
                                </Button>
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  disabled={commands.isRemovingItem}
                                  onClick={() =>
                                    commands.removeItem(order.id, item.id)
                                  }
                                >
                                  <Trash2 className="size-4 text-destructive" />
                                </Button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Columna derecha: Diagnóstico, Notas e Historial de Estados */}
            <div className="space-y-6 lg:col-span-5">
              <OrderDetailsFormCard
                key={`${order.id}-${order.updatedAt}`}
                order={order}
                canDiscount={canDiscount}
                isUpdating={commands.isUpdating}
                onSave={(data) => commands.updateOrder(order.id, data)}
              />

              <OrderStatusTimeline history={order.statusHistory ?? []} />
            </div>
          </div>
        </>
      )}

      {/* Modal de Informe Técnico */}
      <OrderReportModal
        open={isReportModalOpen}
        order={order}
        onClose={() => setIsReportModalOpen(false)}
      />

      {/* Modal para Cambio de Etapa con Nota */}
      {modalConfig && (
        <TransitionNoteModal
          open={Boolean(pendingTransition)}
          title={modalConfig.title}
          description={modalConfig.description}
          noteLabel={modalConfig.noteLabel}
          notePlaceholder={modalConfig.notePlaceholder}
          confirmLabel={modalConfig.confirmLabel}
          requireNote={modalConfig.requireNote}
          isSubmitting={isTransitionSubmitting}
          onClose={() => setPendingTransition(null)}
          onConfirm={handleConfirmTransition}
        />
      )}

      {/* Modal para Completar Orden */}
      <CompleteOrderModal
        open={isCompleteModalOpen}
        mileageIn={order.mileageIn}
        pendingServices={services.filter((srv) => !srv.complete)}
        isSubmitting={commands.isCompleting}
        onClose={() => setIsCompleteModalOpen(false)}
        onConfirm={async (mileageOut, note) => {
          if (await commands.completeOrder(order.id, mileageOut, note)) {
            setIsCompleteModalOpen(false);
          }
        }}
      />

      {/* Modal para Cancelar Orden */}
      <CancelOrderModal
        open={isCancelModalOpen}
        isSubmitting={commands.isCancelling}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={async (reason) => {
          if (await commands.cancelOrder(order.id, reason)) {
            setIsCancelModalOpen(false);
          }
        }}
      />
    </div>
  );
};

const OrderDetailsFormCard: FC<{
  order: WorkOrder;
  canDiscount: boolean;
  isUpdating: boolean;
  onSave: (data: UpdateWorkOrderInput) => Promise<boolean>;
}> = ({ order, canDiscount, isUpdating, onSave }) => {
  const [complaint, setComplaint] = useState(order.complaint ?? "");
  const [diagnosis, setDiagnosis] = useState(order.diagnosis ?? "");
  const [observations, setObservations] = useState(order.observations ?? "");
  const [recommendations, setRecommendations] = useState(
    order.recommendations ?? "",
  );
  const [discount, setDiscount] = useState(String(Number(order.discount ?? 0)));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      complaint: complaint.trim(),
      diagnosis: diagnosis.trim() || null,
      observations: observations.trim() || null,
      recommendations: recommendations.trim() || null,
      discount: Number(discount) || 0,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Diagnóstico y Notas Técnicas</CardTitle>
        <CardDescription>
          Actualiza el diagnóstico, observaciones, recomendaciones y descuento
          de la orden.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field>
            <FieldLabel>Motivo de ingreso / Falla *</FieldLabel>
            <Textarea
              rows={2}
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              required
            />
          </Field>

          <Field>
            <FieldLabel>Diagnóstico técnico</FieldLabel>
            <Textarea
              rows={3}
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="Describe el diagnóstico encontrado..."
            />
          </Field>

          <Field>
            <FieldLabel>Observaciones</FieldLabel>
            <Textarea
              rows={3}
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              placeholder="Observaciones adicionales durante el trabajo..."
            />
          </Field>

          <Field>
            <FieldLabel>Recomendaciones al cliente</FieldLabel>
            <Textarea
              rows={2}
              value={recommendations}
              onChange={(e) => setRecommendations(e.target.value)}
              placeholder="Próximos mantenimientos o cuidados sugeridos..."
            />
          </Field>

          <Field>
            <FieldLabel>
              Descuento (Bs.){" "}
              {!canDiscount && (
                <span className="text-xs font-normal text-muted-foreground">
                  (solo perfiles autorizados)
                </span>
              )}
            </FieldLabel>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={discount}
              readOnly={!canDiscount}
              tabIndex={canDiscount ? undefined : -1}
              className={
                canDiscount
                  ? undefined
                  : "cursor-default bg-muted/60 text-muted-foreground"
              }
              onChange={(e) => setDiscount(e.target.value)}
            />
          </Field>

          <Separator />

          <div className="flex justify-end">
            <Button type="submit" disabled={isUpdating}>
              <Save className="size-4" />{" "}
              {isUpdating ? "Guardando..." : "Guardar cambios"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
