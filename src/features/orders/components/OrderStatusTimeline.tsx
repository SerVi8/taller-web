import type { FC } from "react";
import { format } from "date-fns";
import { ArrowRight, Clock, History, User } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { WorkOrderStatusHistoryEntry } from "../model/order.types";
import { OrderStatusBadge } from "./OrderStatusBadge";

interface OrderStatusTimelineProps {
  history: WorkOrderStatusHistoryEntry[];
  compact?: boolean;
}

function formatElapsed(prevIso: string, currIso: string): string | null {
  const diffMs = new Date(currIso).getTime() - new Date(prevIso).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 60_000) return null;

  const totalMinutes = Math.round(diffMs / 60_000);
  if (totalMinutes < 60) {
    return `+${totalMinutes} min`;
  }

  const totalHours = Math.floor(totalMinutes / 60);
  const remMinutes = totalMinutes % 60;

  if (totalHours < 24) {
    return remMinutes > 0
      ? `+${totalHours} h ${remMinutes} min`
      : `+${totalHours} h`;
  }

  const days = Math.floor(totalHours / 24);
  const remHours = totalHours % 24;
  return remHours > 0 ? `+${days} d ${remHours} h` : `+${days} d`;
}

export const OrderStatusTimelineList: FC<{
  history: WorkOrderStatusHistoryEntry[];
}> = ({ history }) => {
  if (history.length === 0) {
    return (
      <p className="py-3 text-center text-xs text-muted-foreground">
        Sin eventos de estado registrados.
      </p>
    );
  }

  return (
    <ol className="relative ml-2.5 space-y-4 border-l border-border pl-5">
      {history.map((entry, idx) => {
        const prev = idx > 0 ? history[idx - 1] : undefined;
        const elapsed = prev
          ? formatElapsed(prev.createdAt, entry.createdAt)
          : null;
        const isLatest = idx === history.length - 1;

        return (
          <li key={entry.id} className="relative text-sm">
            <span
              className={
                isLatest
                  ? "absolute -left-[25px] top-1.5 size-2.5 rounded-full bg-primary ring-4 ring-primary/15"
                  : "absolute -left-[25px] top-1.5 size-2.5 rounded-full bg-muted-foreground/50 ring-4 ring-background"
              }
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {entry.fromStatus ? (
                  <>
                    <OrderStatusBadge status={entry.fromStatus} />
                    <ArrowRight className="size-3.5 text-muted-foreground" />
                    <OrderStatusBadge status={entry.toStatus} />
                  </>
                ) : (
                  <>
                    <span className="text-xs font-medium text-muted-foreground">
                      Apertura
                    </span>
                    <ArrowRight className="size-3.5 text-muted-foreground" />
                    <OrderStatusBadge status={entry.toStatus} />
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {elapsed && (
                  <span
                    className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 font-medium text-foreground/80"
                    title="Tiempo transcurrido desde la etapa anterior"
                  >
                    <Clock className="size-3" /> {elapsed}
                  </span>
                )}
                <span>
                  {format(new Date(entry.createdAt), "dd/MM/yyyy HH:mm")}
                </span>
              </div>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <User className="size-3" />
                {entry.changedByUser?.name ?? "Sistema"}
              </span>
            </div>

            {entry.note && (
              <p className="mt-1.5 rounded-md border bg-muted/30 px-2.5 py-1.5 text-xs text-foreground/90">
                {entry.note}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
};

export const OrderStatusTimeline: FC<OrderStatusTimelineProps> = ({
  history,
  compact = false,
}) => {
  if (compact) {
    return (
      <section className="space-y-2.5">
        <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <History className="size-3.5" /> Historial de Estados ({history.length})
        </h4>
        <div className="rounded-lg border p-3.5">
          <OrderStatusTimelineList history={history} />
        </div>
      </section>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="size-4 text-primary" /> Historial de Estados
        </CardTitle>
        <CardDescription>
          Bitácora cronológica de etapas, tiempos, responsables y notas.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <OrderStatusTimelineList history={history} />
      </CardContent>
    </Card>
  );
};
