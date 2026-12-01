import { api } from "@/lib/http/api-client";
import type {
  CreateExpenseInput,
  Expense,
  ExpenseFilters,
  ExpensesResponse,
  UpdateExpenseInput,
} from "../model/expense.types";

const expensesUrl = "/expenses";

export const expenseApi = {
  list: async (filters: ExpenseFilters): Promise<ExpensesResponse> =>
    (await api.get<ExpensesResponse>(expensesUrl, { params: filters })).data,

  create: async (data: CreateExpenseInput): Promise<Expense> =>
    (await api.post<Expense>(expensesUrl, data)).data,

  update: async (id: number, data: UpdateExpenseInput): Promise<Expense> =>
    (await api.patch<Expense>(`${expensesUrl}/${id}`, data)).data,

  remove: async (id: number): Promise<void> => {
    await api.delete(`${expensesUrl}/${id}`);
  },
};
