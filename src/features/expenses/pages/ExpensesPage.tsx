import { useState, type FC } from "react";
import { endOfMonth, format, startOfMonth, subMonths } from "date-fns";
import {
  Pencil,
  Plus,
  Printer,
  Receipt,
  Trash2,
  TrendingDown,
  Wallet,
} from "lucide-react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog/ConfirmDialog";
import { DataTable } from "@/components/common/DataTable/DataTable";
import { Pagination } from "@/components/common/DataTable/Pagination";
import type { DataTableColumn } from "@/components/common/DataTable/types";
import { EmptyState } from "@/components/common/EmptyState/EmptyState";
import { ErrorState } from "@/components/common/ErrorState/ErrorState";
import { FilterBar } from "@/components/common/Filters/FilterBar";
import { SearchInput } from "@/components/common/Filters/SearchInput";
import { LoadingState } from "@/components/common/LoadingState/LoadingState";
import PageHeader from "@/components/common/PageHeader/PageHeader";
import { FormActions } from "@/components/forms/FormAction";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { toastError, toastSuccess } from "@/lib/feedback/toast";
import { getApiErrorMessage } from "@/lib/http/get-api-error-message";
import { formatMoney } from "@/lib/utils";
import {
  useCreateExpense,
  useDeleteExpense,
  useExpenses,
  useUpdateExpense,
} from "../hooks/use-expenses";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_PAYMENT_LABELS,
  EXPENSE_PAYMENT_METHODS,
  EXPENSE_TYPE_LABELS,
  EXPENSE_TYPES,
  type CreateExpenseInput,
  type Expense,
  type ExpenseCategory,
  type ExpensePaymentMethod,
  type ExpenseType,
} from "../model/expense.types";
import { printExpensesSheet } from "../utils/print-expenses-sheet";

const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

function getMonthBounds(yearMonth: string): { from: string; to: string } {
  const [y, m] = yearMonth.split("-").map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return {
    from: format(startOfMonth(d), "yyyy-MM-dd"),
    to: format(endOfMonth(d), "yyyy-MM-dd"),
  };
}

function formatMonthLabel(yearMonth: string): string {
  const [y, m] = yearMonth.split("-").map(Number);
  if (!y || !m) return yearMonth;
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export const ExpensesPage = () => {
  const currentYearMonth = format(new Date(), "yyyy-MM");
  const prevYearMonth = format(subMonths(new Date(), 1), "yyyy-MM");

  const [selectedMonth, setSelectedMonth] = useState(currentYearMonth);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ExpenseCategory | "all">("all");
  const [type, setType] = useState<ExpenseType | "all">("all");
  const [page, setPage] = useState(1);

  const [modalState, setModalState] = useState<{
    open: boolean;
    editing?: Expense;
  }>({ open: false });
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);

  const debouncedSearch = useDebouncedValue(search, 300);
  const bounds = selectedMonth ? getMonthBounds(selectedMonth) : null;

  const expensesQuery = useExpenses({
    page,
    limit: 25,
    ...(bounds ? { from: bounds.from, to: bounds.to } : {}),
    category,
    type,
    ...(debouncedSearch.trim() ? { q: debouncedSearch.trim() } : {}),
  });

  const createMutation = useCreateExpense();
  const updateMutation = useUpdateExpense();
  const deleteMutation = useDeleteExpense();

  const expenses = expensesQuery.data?.data ?? [];
  const meta = expensesQuery.data?.meta;
  const summary = expensesQuery.data?.summary ?? {
    totalCount: 0,
    totalAmount: 0,
    fixedAmount: 0,
    variableAmount: 0,
    byCategory: [],
  };

  const topCategory = summary.byCategory[0];
  const periodLabel = selectedMonth
    ? formatMonthLabel(selectedMonth)
    : "Todos los meses";

  const handleSaveExpense = async (values: CreateExpenseInput) => {
    try {
      if (modalState.editing) {
        await updateMutation.mutateAsync({
          id: modalState.editing.id,
          data: values,
        });
        toastSuccess("Gasto actualizado correctamente.");
      } else {
        await createMutation.mutateAsync(values);
        toastSuccess("Gasto registrado correctamente.");
      }
      setModalState({ open: false });
    } catch (error) {
      toastError(getApiErrorMessage(error, "No se pudo guardar el gasto."));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toastSuccess("Gasto eliminado.");
      setDeleteTarget(null);
    } catch (error) {
      toastError(getApiErrorMessage(error, "No se pudo eliminar el gasto."));
    }
  };

  const columns: DataTableColumn<Expense>[] = [
    {
      key: "expenseDate",
      header: "Fecha",
      render: (row) => {
        const d = new Date(`${row.expenseDate}T00:00:00`);
        return Number.isNaN(d.getTime())
          ? row.expenseDate
          : format(d, "dd/MM/yyyy");
      },
    },
    {
      key: "category",
      header: "Categoría",
      render: (row) => (
        <Badge variant="outline">
          {EXPENSE_CATEGORY_LABELS[row.category] ?? row.category}
        </Badge>
      ),
    },
    {
      key: "type",
      header: "Tipo",
      render: (row) => (
        <Badge variant={row.type === "fixed" ? "secondary" : "outline"}>
          {EXPENSE_TYPE_LABELS[row.type]}
        </Badge>
      ),
    },
    {
      key: "description",
      header: "Concepto / Descripción",
      render: (row) => (
        <div className="max-w-md">
          <p className="font-medium">{row.description}</p>
          {row.notes && (
            <p className="line-clamp-1 text-xs text-muted-foreground">
              {row.notes}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "paymentMethod",
      header: "Pago",
      render: (row) => EXPENSE_PAYMENT_LABELS[row.paymentMethod] ?? row.paymentMethod,
    },
    {
      key: "registeredBy",
      header: "Registrado por",
      render: (row) => (
        <span className="text-xs text-muted-foreground">
          {row.registeredBy?.name ?? "—"}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Monto",
      className: "text-right",
      render: (row) => (
        <span className="block text-right font-semibold text-rose-600 dark:text-rose-400">
          {formatMoney(row.amount)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "w-24 text-right",
      render: (row) => (
        <div className="flex justify-end gap-1">
          <Button
            size="icon"
            variant="secondary"
            title="Editar gasto"
            onClick={() => setModalState({ open: true, editing: row })}
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            size="icon"
            variant="destructive"
            title="Eliminar gasto"
            onClick={() => setDeleteTarget(row)}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gastos Operativos del Mes"
        description="Registra alquiler, servicios básicos, sueldos e insumos menores para conocer el saldo real del taller."
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={expenses.length === 0}
              onClick={() =>
                printExpensesSheet({
                  periodLabel,
                  summary,
                  expenses,
                })
              }
            >
              <Printer className="size-4" /> Imprimir / PDF
            </Button>
            <Button onClick={() => setModalState({ open: true })}>
              <Plus className="size-4" /> Registrar gasto
            </Button>
          </div>
        }
      />

      {/* Selector mensual y filtros */}
      <Card size="sm">
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={selectedMonth === currentYearMonth ? "default" : "outline"}
                onClick={() => {
                  setSelectedMonth(currentYearMonth);
                  setPage(1);
                }}
              >
                Este mes
              </Button>
              <Button
                type="button"
                size="sm"
                variant={selectedMonth === prevYearMonth ? "default" : "outline"}
                onClick={() => {
                  setSelectedMonth(prevYearMonth);
                  setPage(1);
                }}
              >
                Mes anterior
              </Button>
              <Button
                type="button"
                size="sm"
                variant={selectedMonth === "" ? "default" : "outline"}
                onClick={() => {
                  setSelectedMonth("");
                  setPage(1);
                }}
              >
                Todos
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Mes:</span>
              <Input
                type="month"
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(e.target.value);
                  setPage(1);
                }}
                className="w-44"
              />
            </div>
          </div>

          <FilterBar>
            <SearchInput
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Buscar por descripción o nota..."
            />

            <Select
              value={category}
              onValueChange={(val) => {
                setCategory(val as ExpenseCategory | "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="w-56">
                <SelectValue>
                  {category === "all"
                    ? "Todas las categorías"
                    : EXPENSE_CATEGORY_LABELS[category]}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {EXPENSE_CATEGORY_LABELS[cat]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={type}
              onValueChange={(val) => {
                setType(val as ExpenseType | "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="w-44">
                <SelectValue>
                  {type === "all"
                    ? "Fijos y variables"
                    : EXPENSE_TYPE_LABELS[type]}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Fijos y variables</SelectItem>
                {EXPENSE_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {EXPENSE_TYPE_LABELS[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterBar>
        </CardContent>
      </Card>

      {expensesQuery.isLoading ? (
        <LoadingState message="Cargando gastos operativos..." />
      ) : expensesQuery.isError ? (
        <ErrorState
          title="No se pudieron cargar los gastos"
          message={getApiErrorMessage(
            expensesQuery.error,
            "Ocurrió un error al consultar los gastos del período.",
          )}
          onRetry={() => expensesQuery.refetch()}
        />
      ) : (
        <>
          {/* KPIs de gastos del mes */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card size="sm">
              <CardHeader>
                <CardDescription className="flex items-center gap-1.5">
                  <TrendingDown className="size-3.5 text-rose-500" /> Total
                  Gastos ({periodLabel})
                </CardDescription>
                <CardTitle className="text-2xl text-rose-600 dark:text-rose-400">
                  {formatMoney(summary.totalAmount)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {summary.totalCount}{" "}
                {summary.totalCount === 1
                  ? "egreso registrado"
                  : "egresos registrados"}
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardDescription className="flex items-center gap-1.5">
                  <Wallet className="size-3.5 text-indigo-500" /> Costos Fijos
                </CardDescription>
                <CardTitle className="text-2xl">
                  {formatMoney(summary.fixedAmount)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Alquiler, servicios básicos, sueldos
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardDescription className="flex items-center gap-1.5">
                  <Receipt className="size-3.5 text-amber-500" /> Costos
                  Variables
                </CardDescription>
                <CardTitle className="text-2xl">
                  {formatMoney(summary.variableAmount)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Insumos menores, mantenimiento, otros
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardDescription>Mayor rubro de gasto</CardDescription>
                <CardTitle className="truncate text-lg">
                  {topCategory
                    ? (EXPENSE_CATEGORY_LABELS[topCategory.category] ??
                      topCategory.category)
                    : "Sin registros"}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {topCategory
                  ? `${formatMoney(topCategory.amount)} (${topCategory.count} reg.)`
                  : "Sin gastos en el período"}
              </CardContent>
            </Card>
          </div>

          {/* Desglose compacto por categoría si hay datos */}
          {summary.byCategory.length > 0 && (
            <Card size="sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">
                  Distribución por categoría ({periodLabel})
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {summary.byCategory.map((item) => {
                  const pct =
                    summary.totalAmount > 0
                      ? Math.round((item.amount / summary.totalAmount) * 100)
                      : 0;
                  return (
                    <div
                      key={item.category}
                      className="space-y-1 rounded-lg border p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-medium">
                          {EXPENSE_CATEGORY_LABELS[item.category] ??
                            item.category}
                        </span>
                        <span className="shrink-0 font-semibold">
                          {formatMoney(item.amount)} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-rose-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {expenses.length === 0 ? (
            <EmptyState
              title="No hay gastos registrados en este período"
              description="Haz clic en 'Registrar gasto' para anotar alquileres, sueldos, servicios básicos o compras de insumos."
              action={
                <Button onClick={() => setModalState({ open: true })}>
                  <Plus className="size-4" /> Registrar gasto
                </Button>
              }
            />
          ) : (
            <div className="space-y-4">
              <DataTable
                data={expenses}
                columns={columns}
                getRowKey={(row) => row.id}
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
        </>
      )}

      <ExpenseFormModal
        open={modalState.open}
        editing={modalState.editing}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        onClose={() => setModalState({ open: false })}
        onSubmit={handleSaveExpense}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="¿Eliminar registro de gasto?"
        description={
          deleteTarget
            ? `Se eliminará "${deleteTarget.description}" (${formatMoney(deleteTarget.amount)}).`
            : undefined
        }
        confirmText="Eliminar"
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};

const ExpenseFormInner: FC<{
  editing?: Expense;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: CreateExpenseInput) => Promise<void>;
}> = ({ editing, isSubmitting, onClose, onSubmit }) => {
  const [expenseDate, setExpenseDate] = useState(
    editing?.expenseDate ?? format(new Date(), "yyyy-MM-dd"),
  );
  const [category, setCategory] = useState<ExpenseCategory>(
    editing?.category ?? "supplies",
  );
  const [type, setType] = useState<ExpenseType>(editing?.type ?? "variable");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [amount, setAmount] = useState(
    editing ? String(Number(editing.amount)) : "",
  );
  const [paymentMethod, setPaymentMethod] = useState<ExpensePaymentMethod>(
    editing?.paymentMethod ?? "cash",
  );
  const [notes, setNotes] = useState(editing?.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleCategoryChange = (nextCat: ExpenseCategory) => {
    setCategory(nextCat);
    if (!editing) {
      if (
        nextCat === "rent" ||
        nextCat === "salaries" ||
        nextCat === "utilities"
      ) {
        setType("fixed");
      } else {
        setType("variable");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!description.trim() || description.trim().length < 2) {
      setError("Ingresa una descripción clara del gasto.");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("El monto del gasto debe ser mayor a 0.");
      return;
    }
    setError(null);
    await onSubmit({
      expenseDate,
      category,
      type,
      description: description.trim(),
      amount: numericAmount,
      paymentMethod,
      notes: notes.trim() || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field>
          <FieldLabel>Fecha del gasto *</FieldLabel>
          <Input
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
            required
          />
        </Field>

        <Field>
          <FieldLabel>Monto (Bs.) *</FieldLabel>
          <Input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            required
          />
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field>
          <FieldLabel>Categoría *</FieldLabel>
          <Select
            value={category}
            onValueChange={(val) => handleCategoryChange(val as ExpenseCategory)}
          >
            <SelectTrigger className="w-full">
              <SelectValue>{EXPENSE_CATEGORY_LABELS[category]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {EXPENSE_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {EXPENSE_CATEGORY_LABELS[cat]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>Clasificación *</FieldLabel>
          <Select
            value={type}
            onValueChange={(val) => setType(val as ExpenseType)}
          >
            <SelectTrigger className="w-full">
              <SelectValue>{EXPENSE_TYPE_LABELS[type]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {EXPENSE_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {EXPENSE_TYPE_LABELS[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      <Field data-invalid={Boolean(error)}>
        <FieldLabel>Concepto / Descripción *</FieldLabel>
        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ej. Pago de energía eléctrica, sueldo ayudante, compra de guantes..."
          required
        />
        {error && <FieldError errors={[{ message: error }]} />}
      </Field>

      <Field>
        <FieldLabel>Método de pago *</FieldLabel>
        <Select
          value={paymentMethod}
          onValueChange={(val) => setPaymentMethod(val as ExpensePaymentMethod)}
        >
          <SelectTrigger className="w-full">
            <SelectValue>{EXPENSE_PAYMENT_LABELS[paymentMethod]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {EXPENSE_PAYMENT_METHODS.map((pm) => (
              <SelectItem key={pm} value={pm}>
                {EXPENSE_PAYMENT_LABELS[pm]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Field>
        <FieldLabel>Nota adicional / Nº recibo (opcional)</FieldLabel>
        <Textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Detalle opcional o número de comprobante..."
        />
      </Field>

      <FormActions>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Guardando..."
            : editing
              ? "Guardar cambios"
              : "Registrar gasto"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
      </FormActions>
    </form>
  );
};

const ExpenseFormModal: FC<{
  open: boolean;
  editing?: Expense;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: CreateExpenseInput) => Promise<void>;
}> = ({ open, editing, isSubmitting, onClose, onSubmit }) => {
  return (
    <Dialog
      open={open}
      onOpenChange={isSubmitting ? undefined : (o) => !o && onClose()}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {editing ? "Editar registro de gasto" : "Registrar gasto operativo"}
          </DialogTitle>
          <DialogDescription>
            Los gastos registrados aquí se descuentan automáticamente en el Saldo Neto del reporte de ingresos.
          </DialogDescription>
        </DialogHeader>
        {open && (
          <ExpenseFormInner
            editing={editing}
            isSubmitting={isSubmitting}
            onClose={onClose}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
