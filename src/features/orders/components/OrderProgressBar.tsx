import { Check, Ban } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WorkOrderStatus } from "../model/order.types";

interface OrderStep {
  key: string;
  label: string;
  description: string;
}

const STEPS: OrderStep[] = [
  {
    key: "open",
    label: "1. Creación",
    description: "Cliente y vehículo",
  },
  {
    key: "diagnosis",
    label: "2. Diagnóstico",
    description: "Revisión técnica",
  },
  {
    key: "pending_approval",
    label: "3. Presupuesto",
    description: "Servicios, productos y aprobación",
  },
  {
    key: "in_progress",
    label: "4. Trabajando",
    description: "Ejecución en taller",
  },
  {
    key: "completed",
    label: "5. Terminado",
    description: "Orden finalizada",
  },
];

function getStepIndex(status: WorkOrderStatus): number {
  switch (status) {
    case "open":
      return 0;
    case "diagnosis":
      return 1;
    case "pending_approval":
    case "price":
      return 2;
    case "in_progress":
      return 3;
    case "completed":
      return 4;
    case "cancelled":
      return -1;
  }
}

interface OrderProgressBarProps {
  status: WorkOrderStatus;
}

export function OrderProgressBar({ status }: OrderProgressBarProps) {
  const isCancelled = status === "cancelled";
  const currentIndex = getStepIndex(status);
  const progressPercent = isCancelled
    ? 0
    : Math.round(((currentIndex + 1) / STEPS.length) * 100);

  return (
    <div className="rounded-xl border bg-card p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
        <span className="font-medium uppercase tracking-wide">
          Progreso de la orden
        </span>
        {isCancelled ? (
          <span className="inline-flex items-center gap-1 font-medium text-destructive">
            <Ban className="size-3.5" /> Orden cancelada
          </span>
        ) : (
          <span>
            Paso {currentIndex + 1} de {STEPS.length} ({progressPercent}%)
          </span>
        )}
      </div>

      {/* Barra continua */}
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full transition-all duration-300",
            isCancelled ? "w-full bg-destructive/40" : "bg-primary",
          )}
          style={!isCancelled ? { width: `${progressPercent}%` } : undefined}
        />
      </div>

      {/* Pasos con scroll horizontal en pantallas angostas */}
      <div className="overflow-x-auto pb-1">
        <div className="grid min-w-[640px] grid-cols-5 gap-3">
          {STEPS.map((step, index) => {
          const isCompleted = !isCancelled && (index < currentIndex || status === "completed");
          const isCurrent = !isCancelled && index === currentIndex && status !== "completed";

          return (
            <div
              key={step.key}
              className={cn(
                "flex items-start gap-2.5 rounded-lg border p-2.5 transition-colors",
                isCurrent && "border-primary bg-primary/5",
                isCompleted && "border-emerald-500/30 bg-emerald-500/5",
                !isCurrent && !isCompleted && "border-border/60 opacity-65",
              )}
            >
              <div
                className={cn(
                  "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  isCompleted && "bg-emerald-600 text-white",
                  isCurrent && "bg-primary text-primary-foreground",
                  !isCurrent && !isCompleted && "bg-muted text-muted-foreground",
                )}
              >
                {isCompleted ? <Check className="size-3.5" /> : index + 1}
              </div>
              <div className="min-w-0">
                <p
                  className={cn(
                    "truncate text-xs font-semibold",
                    isCurrent && "text-primary",
                    isCompleted && "text-emerald-700 dark:text-emerald-400",
                  )}
                >
                  {step.label}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );
}
