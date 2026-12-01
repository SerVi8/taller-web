import type { Pagination } from "@/types/api.types";

export const EXPENSE_CATEGORIES = [
  "salaries",
  "rent",
  "utilities",
  "maintenance",
  "supplies",
  "taxes",
  "other",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  salaries: "Sueldos y ayudantes",
  rent: "Alquiler",
  utilities: "Servicios básicos (Luz/Agua/Internet)",
  maintenance: "Mantenimiento de equipos",
  supplies: "Insumos de taller y papelería",
  taxes: "Impuestos y patentes",
  other: "Otros gastos",
};

export const EXPENSE_TYPES = ["fixed", "variable"] as const;
export type ExpenseType = (typeof EXPENSE_TYPES)[number];

export const EXPENSE_TYPE_LABELS: Record<ExpenseType, string> = {
  fixed: "Costo fijo",
  variable: "Costo variable",
};

export const EXPENSE_PAYMENT_METHODS = ["cash", "qr", "other"] as const;
export type ExpensePaymentMethod = (typeof EXPENSE_PAYMENT_METHODS)[number];

export const EXPENSE_PAYMENT_LABELS: Record<ExpensePaymentMethod, string> = {
  cash: "Efectivo",
  qr: "QR",
  other: "Otro",
};

export interface Expense {
  id: number;
  expenseDate: string;
  category: ExpenseCategory;
  type: ExpenseType;
  description: string;
  amount: number | string;
  paymentMethod: ExpensePaymentMethod;
  notes: string | null;
  userId: number | null;
  registeredBy?: {
    id: number;
    name: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface ExpensesCategoryBreakdown {
  category: ExpenseCategory;
  count: number;
  amount: number;
}

export interface ExpensesSummary {
  totalCount: number;
  totalAmount: number;
  fixedAmount: number;
  variableAmount: number;
  byCategory: ExpensesCategoryBreakdown[];
}

export interface ExpensesResponse {
  data: Expense[];
  meta: Pagination;
  summary: ExpensesSummary;
}

export interface ExpenseFilters {
  page: number;
  limit: number;
  q?: string;
  from?: string;
  to?: string;
  category?: ExpenseCategory | "all";
  type?: ExpenseType | "all";
}

export interface CreateExpenseInput {
  expenseDate: string;
  category: ExpenseCategory;
  type: ExpenseType;
  description: string;
  amount: number;
  paymentMethod: ExpensePaymentMethod;
  notes?: string | null;
}

export type UpdateExpenseInput = Partial<CreateExpenseInput>;
