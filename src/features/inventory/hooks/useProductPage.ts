import { useSearchParams } from "react-router-dom";
import type { Product } from "../model/product.types";
import { useProduct, useProducts } from "./use-product-queries";
import { useProductCommands } from "./use-product-commands";
import type { ProductFormValues } from "../model/product.schema";
import { useListFilters } from "@/hooks/useListFilters";
import { useCrudDialogs } from "@/hooks/use-crud-dialogs";
import { useStockCommands } from "./use-stock-commands";
import type { StockEntryFormValues } from "../model/stock.schema";
import type { StockMovent } from "../model/stock.types";

export function useProductPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const lowStockOnly = searchParams.get("lowStock") === "true";
  const openEntryParam = searchParams.get("entry") === "1";

  const list = useListFilters();

  const dialogsProducts = useCrudDialogs<Product>();
  const dialogsStockMovent = useCrudDialogs<StockMovent>();

  const productsQuery = useProducts({
    ...list.filters,
    ...(lowStockOnly ? { lowStock: true } : {}),
  });

  const needsDetais =
    dialogsProducts.isViewOpen || dialogsProducts.dialog.type === "edit";
  const detailQuery = useProduct(
    needsDetais ? dialogsProducts.item?.id : undefined,
  );

  const { saveProduct, removeProduct, isSaving, isDeleting } =
    useProductCommands();

  const { saveStockEntry, isSaving: isSavingEntry } = useStockCommands();

  const toggleLowStockFilter = () => {
    const next = new URLSearchParams(searchParams);
    if (lowStockOnly) {
      next.delete("lowStock");
    } else {
      next.set("lowStock", "true");
    }
    next.delete("entry");
    setSearchParams(next, { replace: true });
    list.setPage(1);
  };

  const clearEntryParam = () => {
    if (!openEntryParam) return;
    const next = new URLSearchParams(searchParams);
    next.delete("entry");
    setSearchParams(next, { replace: true });
  };

  const handleSubmit = async (data: ProductFormValues) => {
    const editing =
      dialogsProducts.dialog.type === "edit"
        ? dialogsProducts.dialog.item
        : undefined;
    if (await saveProduct(editing, data)) dialogsProducts.close();
  };

  const handleSubmitEntry = async (data: StockEntryFormValues) => {
    if (await saveStockEntry(data)) {
      clearEntryParam();
      dialogsStockMovent.close();
    }
  };

  const handleDelete = async () => {
    if (dialogsProducts.dialog.type !== "delete") return;
    if (await removeProduct(dialogsProducts.dialog.item))
      dialogsProducts.close();
  };

  return {
    list,
    lowStockOnly,
    toggleLowStockFilter,
    isEntryOpen: dialogsStockMovent.isFormOpen || openEntryParam,
    closeEntryModal: () => {
      clearEntryParam();
      dialogsStockMovent.close();
    },
    dialogsProducts,
    dialogsStockMovent,
    productsQuery,
    detailQuery,
    isSaving,
    isSavingEntry,
    isDeleting,
    handleSubmit,
    handleDelete,
    handleSubmitEntry,
  };
}
