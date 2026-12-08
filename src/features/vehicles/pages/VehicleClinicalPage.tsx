import { useNavigate, useParams } from "react-router-dom";
import { format } from "date-fns";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Car,
  CheckCircle2,
  ClipboardList,
  Clock,
  Coins,
  FileHeart,
  Gauge,
  Package,
  Phone,
  Plus,
  Printer,
  User,
  Wrench,
} from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState/EmptyState";
import { ErrorState } from "@/components/common/ErrorState/ErrorState";
import { LoadingState } from "@/components/common/LoadingState/LoadingState";
import PageHeader from "@/components/common/PageHeader/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { OrderStatusBadge } from "@/features/orders/components/OrderStatusBadge";
import { printWorkOrderSheet } from "@/features/orders/utils/print-order-sheet";
import { getApiErrorMessage } from "@/lib/http/get-api-error-message";
import { formatMoney } from "@/lib/utils";
import { useVehicleClinicalHistory } from "../hooks/use-vehicle-queries";
import { printVehicleClinicalSheet } from "../utils/print-vehicle-history";

export const VehicleClinicalPage = () => {
  const { plate } = useParams<{ plate: string }>();
  const navigate = useNavigate();

  const historyQuery = useVehicleClinicalHistory(plate);

  if (historyQuery.isLoading) {
    return <LoadingState message="Cargando historia clínica del vehículo..." />;
  }

  if (historyQuery.isError || !historyQuery.data) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => navigate("/admin/vehicles")}>
          <ArrowLeft className="size-4" /> Volver a vehículos
        </Button>
        <ErrorState
          title={`No se encontró la placa "${plate ?? ""}"`}
          message={getApiErrorMessage(
            historyQuery.error,
            "Verifica el número de placa o registra el vehículo antes de consultar su historial.",
          )}
          onRetry={() => historyQuery.refetch()}
        />
      </div>
    );
  }

  const { vehicle, summary, orders } = historyQuery.data;
  const vehicleSpecs =
    [vehicle.model, vehicle.year, vehicle.color].filter(Boolean).join(" · ") ||
    "Sin modelo detallado";

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Ficha Clínica · ${vehicle.plate}`}
        description={`${vehicleSpecs} · Propietario: ${vehicle.client?.name ?? "—"}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() => navigate("/admin/vehicles")}
            >
              <ArrowLeft className="size-4" /> Vehículos
            </Button>

            <Button
              variant="outline"
              onClick={() => printVehicleClinicalSheet(historyQuery.data)}
            >
              <Printer className="size-4" /> Imprimir ficha (PDF)
            </Button>

            {summary.activeOrder ? (
              <Button
                onClick={() =>
                  navigate(`/admin/orders/${summary.activeOrder!.code}`)
                }
              >
                <Wrench className="size-4" /> Ir a orden activa (
                {summary.activeOrder.code})
              </Button>
            ) : (
              <Button
                onClick={() =>
                  navigate(
                    `/admin/orders/new?clientId=${vehicle.clientId}&vehicleId=${vehicle.id}`,
                  )
                }
              >
                <Plus className="size-4" /> Nueva orden para {vehicle.plate}
              </Button>
            )}
          </div>
        }
      />

      {/* Alerta destacada de última recomendación técnica */}
      {summary.lastRecommendation && (
        <Card size="sm" className="border-amber-500/40 bg-amber-500/10">
          <CardContent className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="font-semibold text-amber-900 dark:text-amber-300">
                  Última recomendación dejada en taller (
                  {summary.lastRecommendation.orderCode} ·{" "}
                  {format(
                    new Date(summary.lastRecommendation.date),
                    "dd/MM/yyyy",
                  )}
                  ):
                </p>
                <p className="text-foreground/90">
                  {summary.lastRecommendation.text}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                navigate(
                  `/admin/orders/${summary.lastRecommendation!.orderCode}`,
                )
              }
            >
              Ver {summary.lastRecommendation.orderCode}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* KPIs clínicos del vehículo */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card size="sm">
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <ClipboardList className="size-3.5 text-primary" /> Intervenciones
            </CardDescription>
            <CardTitle className="text-2xl">{summary.totalOrders}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {summary.closedOrders} cerradas
            {summary.cancelledOrders > 0 &&
              ` · ${summary.cancelledOrders} canceladas`}
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <Gauge className="size-3.5 text-sky-500" /> Último kilometraje
            </CardDescription>
            <CardTitle className="text-2xl">
              {summary.lastMileage !== null
                ? `${summary.lastMileage.toLocaleString("es-BO")} km`
                : "Sin registro"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {summary.lastVisitAt
              ? `Última visita: ${format(new Date(summary.lastVisitAt), "dd/MM/yyyy")}`
              : "Aún no ingresó a taller"}
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <Calendar className="size-3.5 text-violet-500" /> Primera atención
            </CardDescription>
            <CardTitle className="text-2xl">
              {summary.firstVisitAt
                ? format(new Date(summary.firstVisitAt), "dd/MM/yyyy")
                : "—"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Registrado el {format(new Date(vehicle.createdAt), "dd/MM/yyyy")}
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <Coins className="size-3.5 text-emerald-500" /> Total acumulado
            </CardDescription>
            <CardTitle className="text-2xl text-primary">
              {formatMoney(summary.totalSpent)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            En servicios y repuestos (sin canceladas)
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Columna principal: Línea de tiempo de intervenciones */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <FileHeart className="size-4 text-primary" /> Historial de
              intervenciones ({orders.length})
            </h2>
          </div>

          {orders.length === 0 ? (
            <EmptyState
              title="Este vehículo aún no tiene órdenes de trabajo"
              description="Haz clic en 'Nueva orden' arriba para registrar su primera atención en el taller."
            />
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const services = order.services ?? [];
                const items = order.items ?? [];

                return (
                  <Card key={order.id}>
                    <CardHeader className="pb-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/admin/orders/${order.code}`)
                              }
                              className="font-mono text-base font-bold text-primary hover:underline"
                            >
                              {order.code}
                            </button>
                            <OrderStatusBadge status={order.status} />
                            <span className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-2 py-0.5 text-xs font-medium">
                              <Gauge className="size-3 text-muted-foreground" />
                              {order.mileageIn.toLocaleString("es-BO")} km
                              {order.mileageOut !== null &&
                                ` → ${order.mileageOut.toLocaleString("es-BO")} km`}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Ingreso:{" "}
                            {format(
                              new Date(order.openedAt),
                              "dd/MM/yyyy HH:mm",
                            )}
                            {order.completedAt &&
                              ` · Terminado: ${format(new Date(order.completedAt), "dd/MM/yyyy HH:mm")}`}
                            {order.deliveredAt &&
                              ` · Entregado: ${format(new Date(order.deliveredAt), "dd/MM/yyyy HH:mm")}`}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <span className="block text-[11px] text-muted-foreground">
                              Total
                            </span>
                            <span className="font-bold text-primary">
                              {formatMoney(order.total)}
                            </span>
                          </div>
                          <Button
                            size="icon"
                            variant="ghost"
                            title="Imprimir / PDF de esta orden"
                            onClick={() => printWorkOrderSheet(order)}
                          >
                            <Printer className="size-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-3 text-sm">
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <div className="rounded-lg border bg-muted/20 p-2.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Motivo de ingreso
                          </p>
                          <p className="mt-0.5 text-xs">{order.complaint}</p>
                        </div>
                        <div className="rounded-lg border bg-muted/20 p-2.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Diagnóstico técnico
                          </p>
                          <p className="mt-0.5 text-xs">
                            {order.diagnosis || "Sin diagnóstico detallado."}
                          </p>
                        </div>
                      </div>

                      {services.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Servicios / Mano de obra ({services.length})
                          </p>
                          <div className="divide-y rounded-lg border text-xs">
                            {services.map((srv) => (
                              <div
                                key={srv.id}
                                className="flex items-center justify-between gap-2 px-3 py-1.5"
                              >
                                <div className="flex items-center gap-2">
                                  {srv.complete ? (
                                    <CheckCircle2 className="size-3.5 shrink-0 text-emerald-500" />
                                  ) : (
                                    <Clock className="size-3.5 shrink-0 text-muted-foreground" />
                                  )}
                                  <span>
                                    {srv.title ? (
                                      <>
                                        <span className="font-medium">
                                          {srv.title}
                                        </span>
                                        {srv.description &&
                                          srv.description.toLowerCase() !==
                                            srv.title.toLowerCase() && (
                                            <span className="text-muted-foreground">
                                              {" "}
                                              — {srv.description}
                                            </span>
                                          )}
                                      </>
                                    ) : (
                                      srv.description
                                    )}
                                  </span>
                                </div>
                                <span className="shrink-0 font-medium">
                                  {formatMoney(srv.price)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {items.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Repuestos e insumos utilizados ({items.length})
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {items.map((item) => (
                              <Badge
                                key={item.id}
                                variant="secondary"
                                className="font-normal"
                              >
                                <span className="font-semibold">
                                  {Number(item.quantity)}×
                                </span>{" "}
                                {item.product?.name ??
                                  `Producto #${item.productId}`}
                                {item.product?.sku && (
                                  <span className="ml-1 font-mono text-[10px] text-muted-foreground">
                                    ({item.product.sku})
                                  </span>
                                )}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {(order.recommendations || order.observations) && (
                        <div className="rounded-lg border border-dashed p-2.5 text-xs space-y-1">
                          {order.observations && (
                            <p>
                              <span className="font-semibold text-muted-foreground">
                                Observaciones:{" "}
                              </span>
                              {order.observations}
                            </p>
                          )}
                          {order.recommendations && (
                            <p>
                              <span className="font-semibold text-amber-700 dark:text-amber-400">
                                Recomendación:{" "}
                              </span>
                              {order.recommendations}
                            </p>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Columna lateral: Ficha técnica + Insumos habituales */}
        <div className="space-y-6 lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Car className="size-4 text-primary" /> Ficha de Identificación
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="rounded-lg border bg-muted/30 p-3 text-center">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Matrícula / Placa
                </span>
                <p className="font-mono text-2xl font-extrabold tracking-wider text-primary">
                  {vehicle.plate}
                </p>
              </div>

              <dl className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Marca / Modelo:</dt>
                  <dd className="font-medium">{vehicle.model || "—"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Año:</dt>
                  <dd className="font-medium">{vehicle.year ?? "—"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Color:</dt>
                  <dd className="font-medium">{vehicle.color || "—"}</dd>
                </div>
              </dl>

              <Separator />

              <div className="space-y-1.5 text-xs">
                <p className="font-semibold uppercase tracking-wider text-muted-foreground text-[10px]">
                  Propietario Registrado
                </p>
                <div className="flex items-center gap-2 font-medium text-sm">
                  <User className="size-3.5 text-muted-foreground" />
                  <span>{vehicle.client?.name ?? "—"}</span>
                </div>
                {vehicle.client?.phone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="size-3.5" />
                    <span>{vehicle.client.phone}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="size-4 text-primary" /> Insumos Habituales
              </CardTitle>
              <CardDescription>
                Aceites, filtros y repuestos aplicados anteriormente a este
                vehículo.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {summary.frequentProducts.length === 0 ? (
                <p className="py-3 text-center text-xs text-muted-foreground">
                  Aún no se han registrado productos de inventario para este
                  vehículo.
                </p>
              ) : (
                <div className="divide-y rounded-lg border">
                  {summary.frequentProducts.map((prod) => (
                    <div
                      key={prod.productId}
                      className="flex items-center justify-between gap-2 p-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{prod.name}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {prod.sku} · Últ.{" "}
                          {format(new Date(prod.lastUsedAt), "dd/MM/yyyy")}
                        </p>
                      </div>
                      <Badge variant="secondary" className="shrink-0">
                        {prod.totalQuantity} ({prod.timesUsed}×)
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
