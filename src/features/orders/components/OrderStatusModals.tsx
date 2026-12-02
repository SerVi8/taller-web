import { useState, type FC } from "react";
import { AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { FormActions } from "@/components/forms/FormAction";
import type { WorkOrderServiceItem } from "../model/order.types";

interface CompleteOrderModalProps {
  open: boolean;
  mileageIn: number;
  pendingServices?: WorkOrderServiceItem[];
  isSubmitting?: boolean;
  onClose: () => void;
  onConfirm: (mileageOut: number, note?: string | null) => Promise<void>;
}

const CompleteOrderForm: FC<{
  mileageIn: number;
  pendingServices: WorkOrderServiceItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (mileageOut: number, note?: string | null) => Promise<void>;
}> = ({ mileageIn, pendingServices, isSubmitting, onClose, onConfirm }) => {
  const [mileageOut, setMileageOut] = useState(String(mileageIn));
  const [note, setNote] = useState("");
  const [confirmIncomplete, setConfirmIncomplete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasPendingServices = pendingServices.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(mileageOut);
    if (!Number.isInteger(numeric) || numeric < mileageIn) {
      setError(
        `El kilometraje de salida no puede ser menor al de ingreso (${mileageIn} km).`,
      );
      return;
    }
    setError(null);
    await onConfirm(numeric, note.trim() || null);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {hasPendingServices && (
        <div className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-3 text-xs space-y-2.5">
          <div className="flex items-start gap-2 text-amber-800 dark:text-amber-300">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div className="space-y-1">
              <p className="font-semibold">
                Advertencia: Hay {pendingServices.length}{" "}
                {pendingServices.length === 1
                  ? "servicio sin marcar como realizado"
                  : "servicios sin marcar como realizados"}
              </p>
              <ul className="list-disc pl-4 space-y-0.5 text-amber-900/90 dark:text-amber-200/90">
                {pendingServices.map((srv) => (
                  <li key={srv.id}>
                    {srv.title ? `${srv.title}: ${srv.description}` : srv.description}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2 border-t border-amber-500/30 pt-2 font-medium text-foreground">
            <Checkbox
              checked={confirmIncomplete}
              onCheckedChange={(checked) =>
                setConfirmIncomplete(Boolean(checked))
              }
              className="mt-0.5"
            />
            <span>
              Confirmo terminar la orden de todas formas con servicios pendientes. *
            </span>
          </label>
        </div>
      )}

      <Field data-invalid={Boolean(error)}>
        <FieldLabel>
          Kilometraje de salida (ingreso: {mileageIn.toLocaleString("es-BO")} km) *
        </FieldLabel>
        <Input
          type="number"
          min={mileageIn}
          value={mileageOut}
          onChange={(e) => setMileageOut(e.target.value)}
          placeholder={String(mileageIn)}
        />
        {error && <FieldError errors={[{ message: error }]} />}
      </Field>

      <Field>
        <FieldLabel>Nota de cierre (opcional)</FieldLabel>
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Ej. Prueba en ruta satisfactoria, niveles revisados..."
          rows={2}
        />
      </Field>

      <FormActions>
        <Button
          type="submit"
          disabled={isSubmitting || (hasPendingServices && !confirmIncomplete)}
        >
          {isSubmitting
            ? "Guardando..."
            : hasPendingServices
              ? "Confirmar y terminar de todos modos"
              : "Confirmar terminado"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
      </FormActions>
    </form>
  );
};

export const CompleteOrderModal: FC<CompleteOrderModalProps> = ({
  open,
  mileageIn,
  pendingServices = [],
  isSubmitting = false,
  onClose,
  onConfirm,
}) => {
  return (
    <Dialog
      open={open}
      onOpenChange={isSubmitting ? undefined : (o) => !o && onClose()}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Marcar trabajo como terminado</DialogTitle>
          <DialogDescription>
            Registra el kilometraje final del vehículo. Luego podrás registrar la entrega al cliente.
          </DialogDescription>
        </DialogHeader>
        {open && (
          <CompleteOrderForm
            mileageIn={mileageIn}
            pendingServices={pendingServices}
            isSubmitting={isSubmitting}
            onClose={onClose}
            onConfirm={onConfirm}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

interface TransitionNoteModalProps {
  open: boolean;
  title: string;
  description: string;
  noteLabel?: string;
  notePlaceholder?: string;
  confirmLabel: string;
  requireNote?: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onConfirm: (note: string | null) => Promise<void>;
}

const TransitionNoteForm: FC<{
  noteLabel: string;
  notePlaceholder: string;
  confirmLabel: string;
  requireNote: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (note: string | null) => Promise<void>;
}> = ({
  noteLabel,
  notePlaceholder,
  confirmLabel,
  requireNote,
  isSubmitting,
  onClose,
  onConfirm,
}) => {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = note.trim();
    if (requireNote && !trimmed) {
      setError("Por favor ingresa una nota o motivo.");
      return;
    }
    setError(null);
    await onConfirm(trimmed || null);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field data-invalid={Boolean(error)}>
        <FieldLabel>
          {noteLabel}{requireNote ? " *" : ""}
        </FieldLabel>
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={notePlaceholder}
          rows={3}
        />
        {error && <FieldError errors={[{ message: error }]} />}
      </Field>
      <FormActions>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando..." : confirmLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </FormActions>
    </form>
  );
};

export const TransitionNoteModal: FC<TransitionNoteModalProps> = ({
  open,
  title,
  description,
  noteLabel = "Nota para el historial (opcional)",
  notePlaceholder = "Agrega un detalle sobre este cambio de etapa...",
  confirmLabel,
  requireNote = false,
  isSubmitting = false,
  onClose,
  onConfirm,
}) => {
  return (
    <Dialog
      open={open}
      onOpenChange={isSubmitting ? undefined : (o) => !o && onClose()}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {open && (
          <TransitionNoteForm
            noteLabel={noteLabel}
            notePlaceholder={notePlaceholder}
            confirmLabel={confirmLabel}
            requireNote={requireNote}
            isSubmitting={isSubmitting}
            onClose={onClose}
            onConfirm={onConfirm}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

interface CancelOrderModalProps {
  open: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
}

const CancelOrderForm: FC<{
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
}> = ({ isSubmitting, onClose, onConfirm }) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError("Ingresa el motivo de la cancelación.");
      return;
    }
    setError(null);
    await onConfirm(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field data-invalid={Boolean(error)}>
        <FieldLabel>Motivo de cancelación *</FieldLabel>
        <Textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Ej. El cliente decidió postergar la reparación..."
          rows={3}
        />
        {error && <FieldError errors={[{ message: error }]} />}
      </Field>
      <FormActions>
        <Button type="submit" variant="destructive" disabled={isSubmitting}>
          {isSubmitting ? "Cancelando..." : "Confirmar cancelación"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </FormActions>
    </form>
  );
};

export const CancelOrderModal: FC<CancelOrderModalProps> = ({
  open,
  isSubmitting = false,
  onClose,
  onConfirm,
}) => {
  return (
    <Dialog
      open={open}
      onOpenChange={isSubmitting ? undefined : (o) => !o && onClose()}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cancelar orden de trabajo</DialogTitle>
          <DialogDescription>
            Al cancelar la orden, cualquier repuesto asignado será devuelto automáticamente al stock.
          </DialogDescription>
        </DialogHeader>
        {open && (
          <CancelOrderForm
            isSubmitting={isSubmitting}
            onClose={onClose}
            onConfirm={onConfirm}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
