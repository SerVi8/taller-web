import { useMutation, useQueryClient } from "@tanstack/react-query";
import { serviceApi } from "../api/service.api";
import { serviceKeys } from "../model/service.keys";
import type {
  CreateServiceInput,
  UpdateServiceInput,
} from "../model/service.types";

export function useCreateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateServiceInput) => serviceApi.create(data),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: serviceKeys.lists() }),
  });
}

export function useUpdateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateServiceInput }) =>
      serviceApi.update(id, data),
    onSuccess: async (_service, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: serviceKeys.detail(id) }),
        queryClient.invalidateQueries({ queryKey: serviceKeys.lists() }),
      ]);
    },
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => serviceApi.remove(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: serviceKeys.lists() }),
  });
}
