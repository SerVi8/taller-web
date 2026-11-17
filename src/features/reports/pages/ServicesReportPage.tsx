import { useState } from "react";
import { format, startOfMonth, subDays, subMonths } from "date-fns";
import { Printer, Trophy } from "lucide-react";
import { DataTable } from "@/components/common/DataTable/DataTable";
import type { DataTableColumn } from "@/components/common/DataTable/types";
import { EmptyState } from "@/components/common/EmptyState/EmptyState";
import { ErrorState } from "@/components/common/ErrorState/ErrorState";
import { FilterBar } from "@/components/common/Filters/FilterBar";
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
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/lib/http/get-api-error-message";
import { formatMoney } from "@/lib/utils";
import { useTopServicesReport } from "../hooks/use-report-queries";
import type { TopServiceReportItem } from "../model/report.types";

type PeriodPreset = "7d" | "30d" | "month" | "3m" | "all" | "custom";

const todayIso = () => format(new Date(), "yyyy-MM-dd");

const getPresetDates = (
  preset: Exclude<PeriodPreset, "custom">,
): { from: string; to: string } => {
  const now = new Date();
  const to = format(now, "yyyy-MM-dd");

  switch (preset) {
    case "7d":
      return { from: format(subDays(now, 6), "yyyy-MM-dd"), to };
    case "30d":
      return { from: format(subDays(now, 29), "yyyy-MM-dd"), to };
    case "month":
      return { from: format(startOfMonth(now), "yyyy-MM-dd"), to };
    case "3m":
      return { from: format(subMonths(now, 3), "yyyy-MM-dd"), to };
    case "all":
      return { from: "", to: "" };
  }
};

const PRESET_OPTIONS: Array<{
  id: Exclude<PeriodPreset, "custom">;
  label: string;
}> = [
  { id: "7d", label: "Últimos 7 días" },
  { id: "30d", label: "Últimos 30 días" },
  { id: "month", label: "Este mes" },
  { id: "3m", label: "Últimos 3 meses" },
  { id: "all", label: "Todo" },
];

export const ServicesReportPage = () => {
  const initial = getPresetDates("30d");
  const [preset, setPreset] = useState<PeriodPreset>("30d");
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.to);

  const hasInvalidRange = Boolean(from && to && from > to);

  const reportQuery = useTopServicesReport(
    {
      from: from || undefined,
      to: to || undefined,
      limit: 25,
    },
    !hasInvalidRange,
  );

  const handleSelectPreset = (next: Exclude<PeriodPreset, "custom">) => {
    const dates = getPresetDates(next);
    setPreset(next);
    setFrom(dates.from);
    setTo(dates.to);
  };

  const handleFromChange = (value: string) => {
    setPreset("custom");
    setFrom(value);
  };

  const handleToChange = (value: string) => {
    setPreset("custom");
    setTo(value);
  };

  const items = reportQuery.data?.data ?? [];
  const summary = reportQuery.data?.summary ?? {
    totalUsages: 0,
    totalOrders: 0,
    totalRevenue: 0,
    distinctServices: 0,
  };
  const topService = items[0];
  const maxUsage = topService?.usageCount ?? 0;

  const columns: DataTableColumn<TopServiceReportItem & { rank: number }>[] = [
    {
      key: "rank",
      header: "#",
      className: "w-14",
      render: (row) => (
        <Badge variant={row.rank <= 3 ? "default" : "secondary"}>
          #{row.rank}
        </Badge>
      ),
    },
    {
      key: "serviceName",
      header: "Servicio",
      render: (row) => <span className="font-medium">{row.serviceName}</span>,
    },
    {
      key: "usageCount",
      header: "Veces usado",
      render: (row) => {
        const share =
          summary.totalUsages > 0
            ? Math.round((row.usageCount / summary.totalUsages) * 100)
            : 0;
        const barWidth =
          maxUsage > 0 ? Math.round((row.usageCount / maxUsage) * 100) : 0;

        return (
          <div className="min-w-44 space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold">{row.usageCount}</span>
              <span className="text-xs text-muted-foreground">{share}%</span>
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
      key: "completedCount",
      header: "Completados",
      render: (row) => `${row.completedCount} / ${row.usageCount}`,
    },
    {
      key: "ordersCount",
      header: "Órdenes",
    },
    {
      key: "avgPrice",
      header: "Precio prom.",
      render: (row) => formatMoney(row.avgPrice),
    },
    {
      key: "totalRevenue",
      header: "Total generado",
      render: (row) => (
        <span className="font-medium">{formatMoney(row.totalRevenue)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reportes · Servicios más usados"
        description="Consulta qué servicios tienen mayor demanda e ingresos en un período de tiempo."
        action={
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="size-4" /> Imprimir
          </Button>
        }
      />

      {/* Filtros de período */}
      <Card size="sm">
        <CardContent className="space-y-4">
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

          <FilterBar>
            <Field className="w-full sm:w-48">
              <FieldLabel htmlFor="report-from">Desde</FieldLabel>
              <Input
                id="report-from"
                type="date"
                max={to || todayIso()}
                value={from}
                onChange={(e) => handleFromChange(e.target.value)}
              />
            </Field>
            <Field className="w-full sm:w-48">
              <FieldLabel htmlFor="report-to">Hasta</FieldLabel>
              <Input
                id="report-to"
                type="date"
                min={from || undefined}
                max={todayIso()}
                value={to}
                onChange={(e) => handleToChange(e.target.value)}
              />
            </Field>
          </FilterBar>

          {hasInvalidRange && (
            <p className="text-sm text-destructive">
              La fecha inicial no puede ser posterior a la fecha final.
            </p>
          )}
        </CardContent>
      </Card>

      {reportQuery.isLoading ? (
        <LoadingState message="Generando reporte de servicios..." />
      ) : reportQuery.isError ? (
        <ErrorState
          title="No se pudo generar el reporte"
          message={getApiErrorMessage(
            reportQuery.error,
            "Ocurrió un error al consultar los servicios más usados.",
          )}
          onRetry={() => reportQuery.refetch()}
        />
      ) : (
        <>
          {/* Resumen KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card size="sm">
              <CardHeader>
                <CardDescription>Total de servicios en órdenes</CardDescription>
                <CardTitle className="text-2xl">
                  {summary.totalUsages}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {summary.distinctServices} servicios distintos registrados
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardDescription className="flex items-center gap-1.5">
                  <Trophy className="size-3.5 text-amber-500" /> Servicio más
                  usado
                </CardDescription>
                <CardTitle className="truncate text-lg">
                  {topService ? topService.serviceName : "Sin datos"}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {topService
                  ? `${topService.usageCount} veces en ${topService.ordersCount} órdenes`
                  : "No hay registros en el período"}
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardDescription>Ingresos por servicios</CardDescription>
                <CardTitle className="text-2xl text-primary">
                  {formatMoney(summary.totalRevenue)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Excluye órdenes canceladas
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardDescription>Órdenes con servicios</CardDescription>
                <CardTitle className="text-2xl">
                  {summary.totalOrders}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Según fecha de apertura de la orden
              </CardContent>
            </Card>
          </div>

          {/* Tabla de ranking */}
          {items.length === 0 ? (
            <EmptyState
              title="No hay servicios registrados en este período"
              description="Prueba ampliando el rango de fechas o seleccionando 'Todo'."
            />
          ) : (
            <DataTable
              data={items.map((item, idx) => ({ ...item, rank: idx + 1 }))}
              columns={columns}
              getRowKey={(row) => `${row.rank}-${row.serviceName}`}
            />
          )}
        </>
      )}
    </div>
  );
};
