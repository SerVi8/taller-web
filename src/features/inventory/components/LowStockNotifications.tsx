import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  PackagePlus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { toastWarning } from "@/lib/feedback/toast";
import { cn } from "@/lib/utils";
import { useLowStockAlerts } from "../hooks/use-product-queries";

export function LowStockNotifications() {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const canViewInventory = can("inventory.view");
  const canRegisterEntries = can("inventory.register_entries");

  const [open, setOpen] = useState(false);
  const alertsQuery = useLowStockAlerts(canViewInventory);

  const knownAlertIdsRef = useRef<Set<number> | null>(null);

  useEffect(() => {
    if (!alertsQuery.data) return;

    const currentIds = new Set(alertsQuery.data.items.map((i) => i.id));

    // En la primera carga solo inicializamos la referencia para no spamear al refrescar
    if (knownAlertIdsRef.current === null) {
      knownAlertIdsRef.current = currentIds;
      return;
    }

    const newlyTriggered = alertsQuery.data.items.filter(
      (item) => !knownAlertIdsRef.current!.has(item.id),
    );

    if (newlyTriggered.length === 1) {
      const p = newlyTriggered[0];
      toastWarning(
        p.stock <= 0
          ? `"${p.name}" se quedó sin stock disponible.`
          : `"${p.name}" llegó a stock bajo (${p.stock} : ""}, mín. ${p.minStock}).`,
      );
    } else if (newlyTriggered.length > 1) {
      toastWarning(
        `${newlyTriggered.length} productos acaban de entrar en alerta de stock bajo.`,
      );
    }

    knownAlertIdsRef.current = currentIds;
  }, [alertsQuery.data]);

  if (!canViewInventory) return null;

  const data = alertsQuery.data;
  const totalAlerts = data?.totalAlerts ?? 0;
  const outOfStockCount = data?.outOfStockCount ?? 0;
  const lowStockCount = data?.lowStockCount ?? 0;
  const items = data?.items ?? [];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label="Notificaciones de stock"
            className={cn(
              "relative gap-1.5",
              totalAlerts > 0 &&
                "border-amber-500/50 text-amber-700 hover:bg-amber-500/10 dark:text-amber-400",
            )}
          />
        }
      >
        <Bell className="size-4" />
        {totalAlerts > 0 && (
          <span
            className={cn(
              "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] leading-none font-bold text-white",
              outOfStockCount > 0 ? "bg-destructive" : "bg-amber-500",
            )}
          >
            {totalAlerts > 99 ? "99+" : totalAlerts}
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent align="end" className="w-80 sm:w-96 p-0 overflow-hidden">
        <div className="border-b bg-muted/30 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold">Alertas de Inventario</span>
            {totalAlerts > 0 && (
              <div className="flex items-center gap-1">
                {outOfStockCount > 0 && (
                  <Badge variant="destructive" className="text-[10px]">
                    {outOfStockCount} agotado{outOfStockCount === 1 ? "" : "s"}
                  </Badge>
                )}
                {lowStockCount > 0 && (
                  <Badge variant="secondary" className="text-[10px]">
                    {lowStockCount} bajo{lowStockCount === 1 ? "" : "s"}
                  </Badge>
                )}
              </div>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Productos agotados o por debajo de su stock mínimo.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1.5 px-4 py-7 text-center">
            <CheckCircle2 className="size-7 text-emerald-500" />
            <p className="text-sm font-medium">Inventario al día</p>
            <p className="text-xs text-muted-foreground">
              Ningún producto activo está por debajo de su stock mínimo.
            </p>
          </div>
        ) : (
          <div className="max-h-72 divide-y overflow-y-auto">
            {items.map((item) => {
              const isOut = item.stock <= 0;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs hover:bg-muted/30"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle
                        className={cn(
                          "size-3.5 shrink-0",
                          isOut ? "text-destructive" : "text-amber-500",
                        )}
                      />
                      <p className="truncate font-medium text-foreground">
                        {item.name}
                      </p>
                    </div>
                    <p className="mt-0.5 pl-5 font-mono text-[11px] text-muted-foreground">
                      {item.sku} · Mínimo: {item.minStock}
                      {item.unit ? ` ${item.unit}` : ""}
                    </p>
                  </div>

                  <Badge
                    variant={isOut ? "destructive" : "outline"}
                    className={cn(
                      "shrink-0 font-semibold",
                      !isOut &&
                        "border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300",
                    )}
                  >
                    {isOut
                      ? "Sin stock"
                      : `${item.stock}${item.unit ? ` ${item.unit}` : ""}`}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 border-t bg-muted/20 p-2.5">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="text-xs"
            onClick={() => {
              setOpen(false);
              navigate(
                totalAlerts > 0
                  ? "/admin/inventory/products?lowStock=true"
                  : "/admin/inventory/products",
              );
            }}
          >
            {totalAlerts > 0 ? "Ver productos críticos" : "Ir a productos"}{" "}
            <ArrowRight className="size-3.5" />
          </Button>

          {canRegisterEntries && totalAlerts > 0 && (
            <Button
              type="button"
              size="sm"
              className="text-xs"
              onClick={() => {
                setOpen(false);
                navigate("/admin/inventory/products?lowStock=true&entry=1");
              }}
            >
              <PackagePlus className="size-3.5" /> Reponer stock
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
