import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reportKeys } from "@/features/reports/model/report.keys";
import { expenseApi } from "../api/expense.api";
import { expenseKeys } from "../model/expense.keys";
import type {
  CreateExpenseInput,
  ExpenseFilters,
  UpdateExpenseInput,
} from "../model/expense.types";

export function useExpenses(filters: ExpenseFilters, enabled = true) {
  return useQuery({
    queryKey: expenseKeys.list(filters),
    queryFn: () => expenseApi.list(filters),
    enabled,
    placeholderData: (prev) => prev,
  });
}

export function useCreateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateExpenseInput) => expenseApi.create(data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: expenseKeys.all }),
        queryClient.invalidateQueries({ queryKey: reportKeys.all }),
      ]);
    },
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateExpenseInput }) =>
      expenseApi.update(id, data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: expenseKeys.all }),
        queryClient.invalidateQueries({ queryKey: reportKeys.all }),
      ]);
    },
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => expenseApi.remove(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: expenseKeys.all }),
        queryClient.invalidateQueries({ queryKey: reportKeys.all }),
      ]);
    },
  });
}
