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

type Status = "active" | "inactive" | "all";

const STATUS_LABELS: Record<Status, string> = {
  active: "Activos",
  inactive: "Inactivos",
  all: "Todos",
};

interface ServicesFilterProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: Status;
  onStatusChange: (status: Status) => void;
}

export const ServicesFilter: FC<ServicesFilterProps> = ({
  search,
  onSearchChange,
  status,
  onStatusChange,
}) => {
  return (
    <FilterBar>
      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Buscar por nombre o descripción..."
      />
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
