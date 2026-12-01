import { useNavigate } from "react-router-dom";
import { Plus, ShieldCheck } from "lucide-react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog/ConfirmDialog";
import { Pagination } from "@/components/common/DataTable/Pagination";
import { EmptyState } from "@/components/common/EmptyState/EmptyState";
import { ErrorState } from "@/components/common/ErrorState/ErrorState";
import { LoadingState } from "@/components/common/LoadingState/LoadingState";
import PageHeader from "@/components/common/PageHeader/PageHeader";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/http/get-api-error-message";
import { UserModal } from "../components/UserModal";
import { UserPasswordModal } from "../components/UserPasswordModal";
import { UsersFilter } from "../components/UsersFilter";
import { UsersTable } from "../components/UsersTable";
import { useUsersPage } from "../hooks/useUsersPage";

export const UsersPage = () => {
  const navigate = useNavigate();
  const page = useUsersPage();
  const { list, dialogs, usersQuery } = page;

  if (usersQuery.isLoading) {
    return <LoadingState message="Cargando usuarios..." />;
  }

  if (usersQuery.isError) {
    return (
      <ErrorState
        title="No se pudieron cargar los usuarios"
        message={getApiErrorMessage(
          usersQuery.error,
          "Ocurrió un error al cargar los usuarios.",
        )}
        onRetry={() => usersQuery.refetch()}
      />
    );
  }

  const users = usersQuery.data!;
  const hasActiveFilters =
    Boolean(list.search) ||
    list.filters.role !== "all" ||
    list.filters.status !== "active";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usuarios"
        description="Gestiona las cuentas de acceso y roles del personal del taller."
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => navigate("/admin/roles")}
            >
              <ShieldCheck className="size-4" /> Roles y permisos
            </Button>
            <Button onClick={dialogs.openCreate}>
              <Plus /> Nuevo usuario
            </Button>
          </div>
        }
      />

      <UsersFilter
        search={list.search}
        onSearchChange={list.setSearch}
        role={list.filters.role}
        onRoleChange={(role) => list.setExtra({ role })}
        status={list.filters.status}
        onStatusChange={list.setStatus}
      />

      {users.data.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilters
              ? "No se encontraron usuarios con esos filtros"
              : "No hay usuarios registrados"
          }
          action={
            !hasActiveFilters && (
              <Button onClick={dialogs.openCreate}>
                <Plus /> Registrar usuario
              </Button>
            )
          }
        />
      ) : (
        <>
          <UsersTable
            users={users.data}
            onEdit={dialogs.openEdit}
            onChangePassword={page.openPasswordModal}
            onDelete={dialogs.openDelete}
          />
          <Pagination
            page={users.meta.page}
            totalPages={users.meta.totalPages}
            onPageChange={list.setPage}
          />
        </>
      )}

      <UserModal
        open={dialogs.isFormOpen}
        user={
          dialogs.dialog.type === "edit"
            ? (page.detailQuery.data ?? dialogs.dialog.item)
            : undefined
        }
        isLoadingUser={Boolean(
          dialogs.dialog.type === "edit" &&
            !page.detailQuery.data &&
            page.detailQuery.isLoading,
        )}
        isSubmitting={page.isSaving}
        onSubmitCreate={page.handleCreateSubmit}
        onSubmitUpdate={page.handleUpdateSubmit}
        onClose={dialogs.close}
      />

      <UserPasswordModal
        open={Boolean(page.passwordTarget)}
        user={page.passwordTarget}
        isSubmitting={page.isUpdatingPassword}
        onSubmit={page.handlePasswordSubmit}
        onClose={page.closePasswordModal}
      />

      <ConfirmDialog
        open={dialogs.isDeleteOpen}
        title="¿Desactivar usuario?"
        description={
          dialogs.item
            ? `Se desactivará la cuenta de ${dialogs.item.name} y no podrá iniciar sesión.`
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
