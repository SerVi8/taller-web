import type { FC } from "react";
import { KeyRound, Pencil, Trash2 } from "lucide-react";
import { DataTable } from "@/components/common/DataTable/DataTable";
import type { DataTableColumn } from "@/components/common/DataTable/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRoles } from "@/features/roles/hooks/use-roles";
import { formatRoleLabel, type User } from "../model/user.types";

type UsersTableProps = {
  users: User[];
  onEdit: (user: User) => void;
  onChangePassword: (user: User) => void;
  onDelete: (user: User) => void;
};

export const UsersTable: FC<UsersTableProps> = ({
  users,
  onEdit,
  onChangePassword,
  onDelete,
}) => {
  const rolesQuery = useRoles();
  const labelByKey = new Map(
    (rolesQuery.data ?? []).map((r) => [r.key, r.name]),
  );

  const columns: DataTableColumn<User>[] = [
    {
      key: "name",
      header: "Usuario",
    },
    {
      key: "email",
      header: "Correo electrónico",
    },
    {
      key: "role",
      header: "Rol",
      render: (user) => (
        <Badge variant={user.role === "admin" ? "default" : "secondary"}>
          {formatRoleLabel(user.role, labelByKey)}
        </Badge>
      ),
    },
    {
      key: "active",
      header: "Estado",
      render: (user) => (
        <Badge variant={user.active ? "outline" : "destructive"}>
          {user.active ? "Activo" : "Inactivo"}
        </Badge>
      ),
    },
    {
      key: "acciones",
      header: "",
      className: "w-28 text-right",
      render: (user) => (
        <div className="flex justify-end gap-1">
          <Button
            size="icon"
            variant="ghost"
            title="Cambiar contraseña"
            aria-label="Cambiar contraseña"
            onClick={() => onChangePassword(user)}
          >
            <KeyRound />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            title="Editar usuario"
            aria-label="Editar usuario"
            onClick={() => onEdit(user)}
          >
            <Pencil />
          </Button>
          {user.active && (
            <Button
              size="icon"
              variant="destructive"
              title="Desactivar usuario"
              aria-label="Desactivar usuario"
              onClick={() => onDelete(user)}
            >
              <Trash2 />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DataTable
      data={users}
      columns={columns}
      getRowKey={(user) => user.id}
    />
  );
};
