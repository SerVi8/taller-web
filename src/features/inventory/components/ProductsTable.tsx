import type { FC } from "react";
import type { DataTableColumn } from "@/components/common/DataTable/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Eye, Pencil, Trash2 } from "lucide-react";
import { DataTable } from "@/components/common/DataTable/DataTable";
import type { Product } from "../model/product.types";
import { formatMoney } from "@/lib/utils";

type ProductTableProps = {
  products: Product[];
  canViewCosts?: boolean;
  canManageProducts?: boolean;
  onView: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
};

export const ProductsTable: FC<ProductTableProps> = ({
  products,
  canViewCosts = true,
  canManageProducts = true,
  onView,
  onEdit,
  onDelete,
}) => {
  const columns: DataTableColumn<Product>[] = [
    {
      key: "sku",
      header: "CODIGO",
    },
    {
      key: "name",
      header: "Nombre",
    },
    /* {
      key: "unit",
      header: "Unidad",
    }, */
    ...(canViewCosts
      ? [
          {
            key: "costPrice",
            header: "Precio compra",
            render: (product: Product) => formatMoney(product.costPrice),
          },
        ]
      : []),
    {
      key: "salePrice",
      header: "Precio venta",
      render: (product) => formatMoney(product.salePrice),
    },
    {
      key: "stock",
      header: "Existencias",
      render: (product) => {
        const stock = Number(product.stock ?? 0);
        const minStock = Number(product.minStock ?? 0);
        const isOut = stock <= 0;
        const isLow = !isOut && minStock > 0 && stock <= minStock;

        return (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">
              {stock} {/* {product.unit} */}
            </span>
            {isOut && (
              <Badge variant="destructive" className="gap-1 text-[10px]">
                <AlertTriangle className="size-3" /> Sin stock
              </Badge>
            )}
            {isLow && (
              <Badge
                variant="outline"
                className="gap-1 border-amber-500/50 bg-amber-500/10 text-[10px] text-amber-700 dark:text-amber-300"
              >
                <AlertTriangle className="size-3" /> Mín. {minStock}
              </Badge>
            )}
          </div>
        );
      },
    },
    ...(canManageProducts
      ? [
          {
            key: "acciones",
            header: "",
            className: "w-12 text-right",
            render: (product: Product) => (
              <div className="flex justify-end gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Ver detalles"
                  className="hidden"
                  onClick={() => onView(product)}
                >
                  <Eye />
                </Button>
                <Button
                  size="icon"
                  variant="secondary"
                  onClick={() => onEdit(product)}
                >
                  <Pencil />
                </Button>
                <Button
                  size="icon"
                  variant="destructive"
                  onClick={() => onDelete(product)}
                >
                  <Trash2 />
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <DataTable
      data={products}
      columns={columns}
      getRowKey={(product) => product.id}
    />
  );
};
