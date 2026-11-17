import { api } from "@/lib/http/api-client";
import type {
  CreateUserInput,
  UpdateUserInput,
  UpdateUserPasswordInput,
  User,
  UserFilters,
  UsersResponse,
} from "../model/user.types";

const usersUrl = "/users";

export const userApi = {
  list: async (filters: UserFilters): Promise<UsersResponse> =>
    (await api.get<UsersResponse>(usersUrl, { params: filters })).data,
  getById: async (id: number): Promise<User> =>
    (await api.get<User>(`${usersUrl}/${id}`)).data,
  create: async (data: CreateUserInput): Promise<User> =>
    (await api.post<User>(usersUrl, data)).data,
  update: async (id: number, data: UpdateUserInput): Promise<User> =>
    (await api.patch<User>(`${usersUrl}/${id}`, data)).data,
  updatePassword: async (
    id: number,
    data: UpdateUserPasswordInput,
  ): Promise<void> => {
    await api.patch(`${usersUrl}/${id}/password`, data);
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${usersUrl}/${id}`);
  },
};
