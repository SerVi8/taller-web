import { LoadingState } from "@/components/common/LoadingState/LoadingState";
import { useProductPage } from "../hooks/useProductPage";
import { ErrorState } from "@/components/common/ErrorState/ErrorState";
import { getApiErrorMessage } from "@/lib/http/get-api-error-message";
import PageHeader from "@/components/common/PageHeader/PageHeader";
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  NotebookText,
  PackagePlus,
  Plus,
} from "lucide-react";
import { ProductsTable } from "../components/ProductsTable";
import { Pagination } from "@/components/common/DataTable/Pagination";
import { EmptyState } from "@/components/common/EmptyState/EmptyState";
import { ProductModal } from "../components/ProductModal";
import { ProductFilter } from "../components/ProductFilters";
import { ConfirmDialog } from "@/components/common/ConfirmDialog/ConfirmDialog";
import { StockEntryModal } from "../components/StockEntryModal";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/features/auth/hooks/usePermissions";

export const ProductPage = () => {
  const page = useProductPage();
  const navigate = useNavigate();
  const { can } = usePermissions();
  const { list, dialogsProducts, productsQuery, dialogsStockMovent } = page;

  const canViewCosts = can("inventory.view_costs");
  const canManageProducts = can("inventory.manage_products");
  const canRegisterEntries = can("inventory.register_entries");

  if (productsQuery.isLoading)
    return <LoadingState message="Cargando productos..." />;

  if (productsQuery.isError)
    return (
      <ErrorState
        title="No se pudo cargar los productos"
        message={getApiErrorMessage(
          productsQuery.error,
          "Ocurrió un error al cargar los productos.",
        )}
        onRetry={() => productsQuery.refetch()}
      />
    );

  const products = productsQuery.data!;
  return (
    <div className="space-y-6">
      <PageHeader
        title="Productos"
        description="Catálogo de productos, insumos y existencias del taller."
        action={
          <div className="flex flex-wrap gap-2">
            {canManageProducts && (
              <Button onClick={dialogsProducts.openCreate}>
                <Plus /> Nuevo Producto
              </Button>
            )}
            {canRegisterEntries && (
              <Button
                onClick={dialogsStockMovent.openCreate}
                variant="secondary"
              >
                <PackagePlus /> Registrar entrada
              </Button>
            )}
            <Button
              onClick={() => navigate("/admin/inventory/movements")}
              variant="outline"
            >
              <NotebookText /> Ver movimientos
            </Button>
          </div>
        }
      />

      <ProductFilter list={list}>
        <Button
          type="button"
          size="sm"
          variant={page.lowStockOnly ? "default" : "outline"}
          onClick={page.toggleLowStockFilter}
        >
          <AlertTriangle className="size-4" />
          {page.lowStockOnly ? "Viendo solo stock bajo" : "Solo stock bajo"}
        </Button>
      </ProductFilter>

      {products.data.length === 0 ? (
        <EmptyState
          title={
            list.search
              ? "No se encontraron productos"
              : "No hay productos registrados"
          }
          action={
            !list.search &&
            canManageProducts && (
              <Button onClick={dialogsProducts.openCreate}>
                <Plus /> Registrar producto
              </Button>
            )
          }
        />
      ) : (
        <>
          <ProductsTable
            products={products.data}
            canViewCosts={canViewCosts}
            canManageProducts={canManageProducts}
            onView={dialogsProducts.openView}
            onEdit={dialogsProducts.openEdit}
            onDelete={dialogsProducts.openDelete}
          />
          <Pagination
            page={products.meta.page}
            totalPages={products.meta.totalPages}
            onPageChange={list.setPage}
          />
        </>
      )}

      {canManageProducts && (
        <>
          <ProductModal
            open={dialogsProducts.isFormOpen}
            product={
              dialogsProducts.dialog.type === "edit"
                ? page.detailQuery.data
                : undefined
            }
            isLoadingClient={Boolean(
              dialogsProducts.item && page.detailQuery.isLoading,
            )}
            onSubmit={page.handleSubmit}
            isSubmitting={page.isSaving}
            onClose={dialogsProducts.close}
          />

          <ConfirmDialog
            open={dialogsProducts.isDeleteOpen}
            title="¿Eliminar producto?"
            description={
              dialogsProducts.item
                ? `Se desactivará ${dialogsProducts.item.name} - ${dialogsProducts.item.sku}.`
                : undefined
            }
            confirmText="Eliminar"
            onConfirm={page.handleDelete}
            loading={page.isDeleting}
            onClose={dialogsProducts.close}
          />
        </>
      )}

      {canRegisterEntries && (
        <StockEntryModal
          open={page.isEntryOpen}
          onClose={page.closeEntryModal}
          onSubmit={page.handleSubmitEntry}
          isSubmitting={page.isSavingEntry}
        />
      )}
    </div>
  );
};
