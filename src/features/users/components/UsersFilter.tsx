import type { FC } from "react";
import { FilterBar } from "@/components/common/Filters/FilterBar";
import { SearchInput } from "@/components/common/Filters/SearchInput";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  USER_ROLES,
  USER_ROLE_LABELS,
  type UserRole,
} from "../model/user.types";

type Status = "active" | "inactive" | "all";

const STATUS_LABELS: Record<Status, string> = {
  active: "Activos",
  inactive: "Inactivos",
  all: "Todos",
};

interface UsersFilterProps {
  search: string;
  onSearchChange: (value: string) => void;
  role: UserRole | "all";
  onRoleChange: (role: UserRole | "all") => void;
  status: Status;
  onStatusChange: (status: Status) => void;
}

export const UsersFilter: FC<UsersFilterProps> = ({
  search,
  onSearchChange,
  role,
  onRoleChange,
  status,
  onStatusChange,
}) => {
  return (
    <FilterBar>
      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Buscar por nombre o correo..."
      />
      <Select
        value={role}
        onValueChange={(val) => onRoleChange(val as UserRole | "all")}
      >
        <SelectTrigger className="w-44">
          <SelectValue>
            {role === "all" ? "Todos los roles" : USER_ROLE_LABELS[role]}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los roles</SelectItem>
          {USER_ROLES.map((r) => (
            <SelectItem key={r} value={r}>
              {USER_ROLE_LABELS[r]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={status}
        onValueChange={(val) => onStatusChange(val as Status)}
      >
        <SelectTrigger className="w-36">
          <SelectValue>{STATUS_LABELS[status]}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="active">Activos</SelectItem>
          <SelectItem value="inactive">Inactivos</SelectItem>
          <SelectItem value="all">Todos</SelectItem>
        </SelectContent>
      </Select>
    </FilterBar>
  );
};
