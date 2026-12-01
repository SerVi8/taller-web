import { Plus } from "lucide-react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog/ConfirmDialog";
import { Pagination } from "@/components/common/DataTable/Pagination";
import { EmptyState } from "@/components/common/EmptyState/EmptyState";
import { ErrorState } from "@/components/common/ErrorState/ErrorState";
import { LoadingState } from "@/components/common/LoadingState/LoadingState";
import PageHeader from "@/components/common/PageHeader/PageHeader";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/http/get-api-error-message";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { ServiceModal } from "../components/ServiceModal";
import { ServicesFilter } from "../components/ServicesFilter";
import { ServicesTable } from "../components/ServicesTable";
import { useServicesPage } from "../hooks/useServicesPage";

export const ServicesPage = () => {
  const page = useServicesPage();
  const { can } = usePermissions();
  const canManage = can("services.manage");
  const { list, dialogs, servicesQuery } = page;

  if (servicesQuery.isLoading) {
    return <LoadingState message="Cargando servicios..." />;
  }

  if (servicesQuery.isError) {
    return (
      <ErrorState
        title="No se pudieron cargar los servicios"
        message={getApiErrorMessage(
          servicesQuery.error,
          "Ocurrió un error al cargar los servicios.",
        )}
        onRetry={() => servicesQuery.refetch()}
      />
    );
  }

  const services = servicesQuery.data!;
  const hasActiveFilters =
    Boolean(list.search) || list.filters.status !== "active";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Servicios"
        description="Administra el catálogo de servicios y precios base del taller."
        action={
          canManage ? (
            <Button onClick={dialogs.openCreate}>
              <Plus /> Nuevo servicio
            </Button>
          ) : undefined
        }
      />

      <ServicesFilter
        search={list.search}
        onSearchChange={list.setSearch}
        status={list.filters.status}
        onStatusChange={list.setStatus}
      />

      {services.data.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilters
              ? "No se encontraron servicios con esos filtros"
              : "No hay servicios registrados"
          }
          action={
            !hasActiveFilters &&
            canManage && (
              <Button onClick={dialogs.openCreate}>
                <Plus /> Registrar servicio
              </Button>
            )
          }
        />
      ) : (
        <>
          <ServicesTable
            services={services.data}
            canManage={canManage}
            onEdit={dialogs.openEdit}
            onDelete={dialogs.openDelete}
          />
          <Pagination
            page={services.meta.page}
            totalPages={services.meta.totalPages}
            onPageChange={list.setPage}
          />
        </>
      )}

      <ServiceModal
        open={dialogs.isFormOpen}
        service={
          dialogs.dialog.type === "edit"
            ? (page.detailQuery.data ?? dialogs.dialog.item)
            : undefined
        }
        isLoadingService={Boolean(
          dialogs.dialog.type === "edit" &&
            !page.detailQuery.data &&
            page.detailQuery.isLoading,
        )}
        isSubmitting={page.isSaving}
        onSubmit={page.handleSubmit}
        onClose={dialogs.close}
      />

      <ConfirmDialog
        open={dialogs.isDeleteOpen}
        title="¿Desactivar servicio?"
        description={
          dialogs.item
            ? `Se desactivará "${dialogs.item.name}" y dejará de mostrarse como activo.`
            : undefined
        }
        confirmText="Desactivar"
        onConfirm={page.handleDelete}
        loading={page.isDeleting}
        onClose={dialogs.close}
      />
    </div>
  );
};
