import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  format,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
} from "date-fns";
import {
  Coins,
  Download,
  Package,
  Printer,
  TrendingUp,
  Wallet,
  Wrench,
} from "lucide-react";
import { DataTable } from "@/components/common/DataTable/DataTable";
import type { DataTableColumn } from "@/components/common/DataTable/types";
import { EmptyState } from "@/components/common/EmptyState/EmptyState";
import { ErrorState } from "@/components/common/ErrorState/ErrorState";
import { FilterBar } from "@/components/common/Filters/FilterBar";
import { LoadingState } from "@/components/common/LoadingState/LoadingState";
import PageHeader from "@/components/common/PageHeader/PageHeader";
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
import { OrderStatusBadge } from "@/features/orders/components/OrderStatusBadge";
import { getApiErrorMessage } from "@/lib/http/get-api-error-message";
import { formatMoney } from "@/lib/utils";
import { useIncomeReport } from "../hooks/use-report-queries";
import type {
  IncomeGroupBy,
  IncomeReportBucket,
  IncomeReportOrderItem,
} from "../model/report.types";
import {
  exportIncomeReportCsv,
  formatPeriodBucketLabel,
  GROUP_BY_LABELS,
  printIncomeReportSheet,
} from "../utils/income-report-export";

type PeriodPreset =
  | "today"
  | "week"
  | "month"
  | "30d"
  | "3m"
  | "all"
  | "custom";

const todayIso = () => format(new Date(), "yyyy-MM-dd");

const getPresetConfig = (
  preset: Exclude<PeriodPreset, "custom">,
): { from: string; to: string; suggestedGroup: IncomeGroupBy } => {
  const now = new Date();
  const to = format(now, "yyyy-MM-dd");

  switch (preset) {
    case "today":
      return { from: to, to, suggestedGroup: "day" };
    case "week":
      return {
        from: format(startOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd"),
        to,
        suggestedGroup: "day",
      };
    case "month":
      return {
        from: format(startOfMonth(now), "yyyy-MM-dd"),
        to,
        suggestedGroup: "week",
      };
    case "30d":
      return {
        from: format(subDays(now, 29), "yyyy-MM-dd"),
        to,
        suggestedGroup: "week",
      };
    case "3m":
      return {
        from: format(subMonths(now, 3), "yyyy-MM-dd"),
        to,
        suggestedGroup: "month",
      };
    case "all":
      return { from: "", to: "", suggestedGroup: "month" };
  }
};

const PRESET_OPTIONS: Array<{
  id: Exclude<PeriodPreset, "custom">;
  label: string;
}> = [
  { id: "today", label: "Hoy" },
  { id: "week", label: "Esta semana" },
  { id: "month", label: "Este mes" },
  { id: "30d", label: "Últimos 30 días" },
  { id: "3m", label: "Últimos 3 meses" },
  { id: "all", label: "Todo" },
];

const GROUP_OPTIONS: IncomeGroupBy[] = ["day", "week", "month"];

export const IncomeReportPage = () => {
  const navigate = useNavigate();
  const initial = getPresetConfig("month");

  const [preset, setPreset] = useState<PeriodPreset>("month");
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.to);
  const [groupBy, setGroupBy] = useState<IncomeGroupBy>(initial.suggestedGroup);

  const hasInvalidRange = Boolean(from && to && from > to);

  const reportQuery = useIncomeReport(
    {
      from: from || undefined,
      to: to || undefined,
      groupBy,
    },
    !hasInvalidRange,
  );

  const handleSelectPreset = (next: Exclude<PeriodPreset, "custom">) => {
    const cfg = getPresetConfig(next);
    setPreset(next);
    setFrom(cfg.from);
    setTo(cfg.to);
    setGroupBy(cfg.suggestedGroup);
  };

  const report = reportQuery.data;
  const summary = report?.summary ?? {
    ordersCount: 0,
    servicesRevenue: 0,
    itemsRevenue: 0,
    itemsCost: 0,
    totalDiscount: 0,
    netRevenue: 0,
    grossProfit: 0,
    expensesTotal: 0,
    netProfit: 0,
    avgTicket: 0,
    inProgressCount: 0,
    inProgressTotal: 0,
  };
  const series = report?.series ?? [];
  const orders = report?.orders ?? [];

  const grossSubtotal = summary.servicesRevenue + summary.itemsRevenue;
  const servicesShare =
    grossSubtotal > 0
      ? Math.round((summary.servicesRevenue / grossSubtotal) * 100)
      : 0;
  const marginPct =
    summary.netRevenue > 0
      ? Math.round((summary.grossProfit / summary.netRevenue) * 100)
      : 0;

  const maxBucketRevenue = series.reduce(
    (max, b) => Math.max(max, b.netRevenue),
    0,
  );

  const bucketColumns: DataTableColumn<IncomeReportBucket>[] = [
    {
      key: "periodStart",
      header: `Período (${GROUP_BY_LABELS[groupBy]})`,
      render: (row) => (
        <span className="font-medium">
          {formatPeriodBucketLabel(row.periodStart, groupBy)}
        </span>
      ),
    },
    {
      key: "ordersCount",
      header: "Órdenes",
      className: "w-20 text-center",
      render: (row) => <span className="block text-center">{row.ordersCount}</span>,
    },
    {
      key: "servicesRevenue",
      header: "Mano de Obra",
      className: "text-right",
      render: (row) => (
        <span className="block text-right">
          {formatMoney(row.servicesRevenue)}
        </span>
      ),
    },
    {
      key: "itemsRevenue",
      header: "Repuestos",
      className: "text-right",
      render: (row) => (
        <span className="block text-right">
          {formatMoney(row.itemsRevenue)}
        </span>
      ),
    },
    {
      key: "totalDiscount",
      header: "Descuento",
      className: "text-right",
      render: (row) => (
        <span className="block text-right text-muted-foreground">
          {row.totalDiscount > 0 ? `- ${formatMoney(row.totalDiscount)}` : "—"}
        </span>
      ),
    },
    {
      key: "netRevenue",
      header: "Ingreso Neto",
      render: (row) => {
        const barWidth =
          maxBucketRevenue > 0
            ? Math.round((row.netRevenue / maxBucketRevenue) * 100)
            : 0;
        return (
          <div className="min-w-40 space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-primary">
                {formatMoney(row.netRevenue)}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${barWidth}%` }}
              />
            </div>
          </div>
        );
      },
    },
    {
      key: "itemsCost",
      header: "Costo Rep.",
      className: "text-right",
      render: (row) => (
        <span className="block text-right text-muted-foreground">
          {formatMoney(row.itemsCost)}
        </span>
      ),
    },
    {
      key: "grossProfit",
      header: "Ganancia Bruta",
      className: "text-right",
      render: (row) => (
        <span className="block text-right font-semibold text-emerald-600 dark:text-emerald-400">
          {formatMoney(row.grossProfit)}
        </span>
      ),
    },
  ];

  const orderColumns: DataTableColumn<IncomeReportOrderItem>[] = [
    {
      key: "code",
      header: "Orden",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/admin/orders/${row.code}`)}
          className="font-mono font-semibold text-primary hover:underline"
        >
          {row.code}
        </button>
      ),
    },
    {
      key: "closedAt",
      header: "Fecha Cierre",
      render: (row) => format(new Date(row.closedAt), "dd/MM/yyyy HH:mm"),
    },
    {
      key: "vehicle",
      header: "Vehículo / Cliente",
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-medium">
            <span className="font-mono">{row.vehiclePlate}</span>
            {row.vehicleModel ? ` · ${row.vehicleModel}` : ""}
          </span>
          <span className="text-xs text-muted-foreground">
            {row.clientName}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Estado",
      render: (row) => <OrderStatusBadge status={row.status} />,
    },
    {
      key: "servicesRevenue",
      header: "Servicios",
      className: "text-right",
      render: (row) => (
        <span className="block text-right">
          {formatMoney(row.servicesRevenue)}
        </span>
      ),
    },
    {
      key: "itemsRevenue",
      header: "Repuestos",
      className: "text-right",
      render: (row) => (
        <span className="block text-right">
          {formatMoney(row.itemsRevenue)}
        </span>
      ),
    },
    {
      key: "netTotal",
      header: "Total Neto",
      className: "text-right",
      render: (row) => (
        <span className="block text-right font-semibold">
          {formatMoney(row.netTotal)}
        </span>
      ),
    },
    {
      key: "grossProfit",
      header: "Ganancia",
      className: "text-right",
      render: (row) => (
        <span className="block text-right font-medium text-emerald-600 dark:text-emerald-400">
          {formatMoney(row.grossProfit)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reportes · Ingresos y Ganancias"
        description="Resumen consolidado de órdenes terminadas y entregadas, costos de repuestos y utilidad bruta."
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={!report || summary.ordersCount === 0}
              onClick={() => report && exportIncomeReportCsv(report)}
            >
              <Download className="size-4" /> Exportar Excel (CSV)
            </Button>
            <Button
              disabled={!report}
              onClick={() => report && printIncomeReportSheet(report)}
            >
              <Printer className="size-4" /> Imprimir / PDF
            </Button>
          </div>
        }
      />

      {/* Filtros de período y agrupación */}
      <Card size="sm">
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {PRESET_OPTIONS.map((opt) => (
                <Button
                  key={opt.id}
                  type="button"
                  size="sm"
                  variant={preset === opt.id ? "default" : "outline"}
                  onClick={() => handleSelectPreset(opt.id)}
                >
                  {opt.label}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 rounded-lg border bg-muted/30 p-1">
              {GROUP_OPTIONS.map((g) => (
                <Button
                  key={g}
                  type="button"
                  size="sm"
                  variant={groupBy === g ? "secondary" : "ghost"}
                  className="h-7 px-2.5 text-xs"
                  onClick={() => setGroupBy(g)}
                >
                  {GROUP_BY_LABELS[g]}
                </Button>
              ))}
            </div>
          </div>

          <FilterBar>
            <Field className="w-full sm:w-48">
              <FieldLabel htmlFor="income-from">Desde</FieldLabel>
              <Input
                id="income-from"
                type="date"
                max={to || todayIso()}
                value={from}
                onChange={(e) => {
                  setPreset("custom");
                  setFrom(e.target.value);
                }}
              />
            </Field>
            <Field className="w-full sm:w-48">
              <FieldLabel htmlFor="income-to">Hasta</FieldLabel>
              <Input
                id="income-to"
                type="date"
                min={from || undefined}
                max={todayIso()}
                value={to}
                onChange={(e) => {
                  setPreset("custom");
                  setTo(e.target.value);
                }}
              />
            </Field>

            {summary.inProgressCount > 0 && (
              <div className="ml-auto rounded-lg border bg-muted/20 px-3 py-2 text-xs">
                <span className="text-muted-foreground">
                  Actualmente en taller ({summary.inProgressCount}{" "}
                  {summary.inProgressCount === 1 ? "orden" : "órdenes"}):{" "}
                </span>
                <span className="font-semibold text-foreground">
                  {formatMoney(summary.inProgressTotal)}
                </span>
              </div>
            )}
          </FilterBar>

          {hasInvalidRange && (
            <p className="text-sm text-destructive">
              La fecha inicial no puede ser posterior a la fecha final.
            </p>
          )}
        </CardContent>
      </Card>

      {reportQuery.isLoading ? (
        <LoadingState message="Calculando ingresos y ganancias..." />
      ) : reportQuery.isError ? (
        <ErrorState
          title="No se pudo generar el reporte de ingresos"
          message={getApiErrorMessage(
            reportQuery.error,
            "Ocurrió un error al consultar los ingresos del período.",
          )}
          onRetry={() => reportQuery.refetch()}
        />
      ) : (
        <>
          {/* Tarjetas KPI */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card size="sm">
              <CardHeader>
                <CardDescription className="flex items-center gap-1.5">
                  <Coins className="size-3.5 text-primary" /> Ingreso Neto Total
                </CardDescription>
                <CardTitle className="text-2xl text-primary">
                  {formatMoney(summary.netRevenue)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {summary.ordersCount} órdenes cerradas · Ticket prom.{" "}
                <span className="font-medium text-foreground">
                  {formatMoney(summary.avgTicket)}
                </span>
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardDescription className="flex items-center gap-1.5">
                  <Wrench className="size-3.5 text-sky-500" /> Mano de Obra
                  (Servicios)
                </CardDescription>
                <CardTitle className="text-2xl">
                  {formatMoney(summary.servicesRevenue)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Representa el{" "}
                <span className="font-medium text-foreground">
                  {servicesShare}%
                </span>{" "}
                de lo facturado antes de descuentos
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardDescription className="flex items-center gap-1.5">
                  <Package className="size-3.5 text-amber-500" /> Venta de
                  Repuestos
                </CardDescription>
                <CardTitle className="text-2xl">
                  {formatMoney(summary.itemsRevenue)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Costo de inventario:{" "}
                <span className="font-medium text-foreground">
                  {formatMoney(summary.itemsCost)}
                </span>
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardDescription className="flex items-center gap-1.5">
                  <TrendingUp className="size-3.5 text-emerald-500" /> Ganancia
                  Bruta ({marginPct}%)
                </CardDescription>
                <CardTitle className="text-2xl text-emerald-600 dark:text-emerald-400">
                  {formatMoney(summary.grossProfit)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Descuentos otorgados:{" "}
                <span className="font-medium text-foreground">
                  {formatMoney(summary.totalDiscount)}
                </span>
              </CardContent>
            </Card>
          </div>

          {/* Franja de Balance Mensual / Saldo Neto descontando Gastos Operativos */}
          <Card size="sm" className="border-primary/30 bg-primary/5">
            <CardContent className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div>
                  <span className="text-muted-foreground">
                    Ganancia bruta (ventas):{" "}
                  </span>
                  <span className="font-semibold">
                    {formatMoney(summary.grossProfit)}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">
                    Gastos operativos del período:{" "}
                  </span>
                  <span className="font-semibold text-rose-600 dark:text-rose-400">
                    - {formatMoney(summary.expensesTotal)}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">
                    Saldo / Utilidad Neta Final:{" "}
                  </span>
                  <span
                    className={
                      summary.netProfit >= 0
                        ? "text-base font-extrabold text-emerald-700 dark:text-emerald-400"
                        : "text-base font-extrabold text-rose-600 dark:text-rose-400"
                    }
                  >
                    {formatMoney(summary.netProfit)}
                  </span>
                </div>
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={() => navigate("/admin/expenses")}
              >
                <Wallet className="size-4" /> Ver gastos del mes
              </Button>
            </CardContent>
          </Card>

          {series.length === 0 ? (
            <EmptyState
              title="No hay órdenes cerradas en este período"
              description="Solo se contabilizan órdenes en estado Terminado o Entregado. Prueba ampliando el rango de fechas."
            />
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>
                    Evolución de ingresos ({GROUP_BY_LABELS[groupBy].toLowerCase()})
                  </CardTitle>
                  <CardDescription>
                    Comparativa de mano de obra, repuestos, costo de reposición y utilidad bruta por período.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <DataTable
                    data={series}
                    columns={bucketColumns}
                    getRowKey={(row) => row.periodStart}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>
                    Órdenes contabilizadas ({orders.length})
                  </CardTitle>
                  <CardDescription>
                    Detalle individual de las órdenes terminadas y entregadas dentro del rango seleccionado.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <DataTable
                    data={orders}
                    columns={orderColumns}
                    getRowKey={(row) => row.id}
                  />
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  );
};
