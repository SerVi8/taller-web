import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { ArrowRight, Car, FileHeart, Search } from "lucide-react";
import { DataTable } from "@/components/common/DataTable/DataTable";
import { Pagination } from "@/components/common/DataTable/Pagination";
import type { DataTableColumn } from "@/components/common/DataTable/types";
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
import { Input } from "@/components/ui/input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { getApiErrorMessage } from "@/lib/http/get-api-error-message";
import { useVehicles } from "../hooks/use-vehicle-queries";
import type { VehicleListItem } from "../model/vehicle.types";

export const VehiclesPage = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search, 300);

  const vehiclesQuery = useVehicles({
    page,
    limit: 15,
    status: "active",
    ...(debouncedSearch.trim() ? { q: debouncedSearch.trim() } : {}),
  });

  const vehicles = vehiclesQuery.data?.data ?? [];
  const meta = vehiclesQuery.data?.meta;

  const openClinicalByPlate = (plate: string) => {
    const clean = plate.trim().toUpperCase();
    if (!clean) return;
    navigate(`/admin/vehicles/${encodeURIComponent(clean)}`);
  };

  const handleQuickLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = search.trim().toUpperCase();
    if (!clean) return;

    const exact = vehicles.find((v) => v.plate.toUpperCase() === clean);
    if (exact) {
      openClinicalByPlate(exact.plate);
      return;
    }

    if (vehicles.length === 1) {
      openClinicalByPlate(vehicles[0].plate);
      return;
    }

    openClinicalByPlate(clean);
  };

  const columns: DataTableColumn<VehicleListItem>[] = [
    {
      key: "plate",
      header: "Placa",
      render: (v) => (
        <button
          type="button"
          onClick={() => openClinicalByPlate(v.plate)}
          className="inline-flex items-center rounded-md border bg-muted/40 px-2.5 py-1 font-mono text-sm font-bold tracking-wide text-primary transition-colors hover:bg-primary/10"
        >
          {v.plate}
        </button>
      ),
    },
    {
      key: "model",
      header: "Vehículo",
      render: (v) => (
        <div className="flex flex-col">
          <span className="font-medium">{v.model || "Sin modelo"}</span>
          <span className="text-xs text-muted-foreground">
            {[v.year, v.color].filter(Boolean).join(" · ") || "Sin detalles"}
          </span>
        </div>
      ),
    },
    {
      key: "client",
      header: "Propietario",
      render: (v) => (
        <div className="flex flex-col">
          <span>{v.client?.name ?? "—"}</span>
          <span className="text-xs text-muted-foreground">
            {v.client?.phone ?? ""}
          </span>
        </div>
      ),
    },
    {
      key: "lastMileage",
      header: "Último Km",
      render: (v) =>
        v.lastMileage !== null
          ? `${Number(v.lastMileage).toLocaleString("es-BO")} km`
          : "—",
    },
    {
      key: "ordersCount",
      header: "Historial",
      render: (v) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary">
            {v.ordersCount} {v.ordersCount === 1 ? "visita" : "visitas"}
          </Badge>
          {v.activeOrderCode && (
            <Badge variant="default" className="font-mono text-[11px]">
              En taller: {v.activeOrderCode}
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: "lastVisitAt",
      header: "Última atención",
      render: (v) =>
        v.lastVisitAt ? format(new Date(v.lastVisitAt), "dd/MM/yyyy") : "Sin atención",
    },
    {
      key: "actions",
      header: "",
      className: "w-36 text-right",
      render: (v) => (
        <div className="flex justify-end">
          <Button
            size="sm"
            variant="outline"
            onClick={() => openClinicalByPlate(v.plate)}
          >
            <FileHeart className="size-4 text-primary" /> Ficha clínica
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Historial Clínico por Placa"
        description="Busca cualquier vehículo por su placa, modelo o propietario para revisar todas sus intervenciones, kilometrajes e insumos habituales."
      />

      {/* Buscador rápido por placa */}
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Car className="size-4 text-primary" /> Consulta rápida de placa
          </CardTitle>
          <CardDescription>
            Escribe una placa (ej. 4521TKR) y presiona Enter para abrir su historia clínica directamente, o filtra el padrón debajo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleQuickLookup}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Buscar por placa (ej. 4521TKR), modelo o nombre del propietario..."
                className="bg-background pl-9 font-medium"
              />
            </div>
            <Button type="submit" disabled={!search.trim()}>
              Consultar placa <ArrowRight className="size-4" />
            </Button>
          </form>
        </CardContent>
      </Card>

      {vehiclesQuery.isLoading ? (
        <LoadingState message="Cargando padrón de vehículos..." />
      ) : vehiclesQuery.isError ? (
        <ErrorState
          title="No se pudo cargar la lista de vehículos"
          message={getApiErrorMessage(
            vehiclesQuery.error,
            "Ocurrió un error al consultar los vehículos registrados.",
          )}
          onRetry={() => vehiclesQuery.refetch()}
        />
      ) : vehicles.length === 0 ? (
        <EmptyState
          title="No se encontraron vehículos"
          description={
            search.trim()
              ? `No hay coincidencias para "${search.trim()}". Verifica la placa o registra el vehículo desde Clientes.`
              : "Aún no hay vehículos registrados en el sistema."
          }
        />
      ) : (
        <div className="space-y-4">
          <DataTable
            data={vehicles}
            columns={columns}
            getRowKey={(v) => v.id}
          />
          {meta && (
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              onPageChange={setPage}
            />
          )}
        </div>
      )}
    </div>
  );
};
