import { useState, type FC } from "react";
import {
  CheckSquare,
  Lock,
  Pencil,
  Plus,
  Save,
  Shield,
  ShieldCheck,
  Square,
  Trash2,
  Users,
} from "lucide-react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog/ConfirmDialog";
import { ErrorState } from "@/components/common/ErrorState/ErrorState";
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
import { Checkbox } from "@/components/ui/checkbox";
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
import type { PermissionKey } from "@/features/auth/model/auth.types";
import { toastError, toastSuccess } from "@/lib/feedback/toast";
import { getApiErrorMessage } from "@/lib/http/get-api-error-message";
import { cn } from "@/lib/utils";
import {
  useCreateRole,
  useDeleteRole,
  usePermissionsCatalog,
  useRoles,
  useUpdateRole,
  useUpdateRolePermissions,
} from "../hooks/use-roles";
import type { PermissionCatalogItem, RoleItem } from "../model/role.types";

export const RolesPermissionsPage = () => {
  const rolesQuery = useRoles();
  const catalogQuery = usePermissionsCatalog();

  const createRoleMutation = useCreateRole();
  const updateRoleMutation = useUpdateRole();
  const updatePermissionsMutation = useUpdateRolePermissions();
  const deleteRoleMutation = useDeleteRole();

  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [roleModalState, setRoleModalState] = useState<{
    open: boolean;
    editing?: RoleItem;
  }>({ open: false });
  const [deleteTarget, setDeleteTarget] = useState<RoleItem | null>(null);

  if (rolesQuery.isLoading || catalogQuery.isLoading) {
    return <LoadingState message="Cargando roles y matriz de permisos..." />;
  }

  if (rolesQuery.isError || catalogQuery.isError) {
    return (
      <ErrorState
        title="No se pudo cargar la configuración de roles"
        message={getApiErrorMessage(
          rolesQuery.error ?? catalogQuery.error,
          "Ocurrió un error al obtener los roles y permisos.",
        )}
        onRetry={() => {
          void rolesQuery.refetch();
          void catalogQuery.refetch();
        }}
      />
    );
  }

  const roles = rolesQuery.data ?? [];
  const catalog = catalogQuery.data?.permissions ?? [];

  const activeRole =
    roles.find((r) => r.id === selectedRoleId) ?? roles[0] ?? null;

  const handleSaveRoleInfo = async (values: {
    name: string;
    description: string | null;
  }) => {
    try {
      if (roleModalState.editing) {
        await updateRoleMutation.mutateAsync({
          id: roleModalState.editing.id,
          data: values,
        });
        toastSuccess("Rol actualizado correctamente.");
      } else {
        const created = await createRoleMutation.mutateAsync({
          ...values,
          permissions: ["orders.view", "clients.view", "inventory.view"],
        });
        setSelectedRoleId(created.id);
        toastSuccess(`Rol "${created.name}" creado. Configura ahora sus permisos.`);
      }
      setRoleModalState({ open: false });
    } catch (error) {
      toastError(getApiErrorMessage(error, "No se pudo guardar el rol."));
    }
  };

  const handleDeleteRole = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRoleMutation.mutateAsync(deleteTarget.id);
      if (selectedRoleId === deleteTarget.id) {
        setSelectedRoleId(null);
      }
      toastSuccess(`Rol "${deleteTarget.name}" eliminado.`);
      setDeleteTarget(null);
    } catch (error) {
      toastError(getApiErrorMessage(error, "No se pudo eliminar el rol."));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles y Matriz de Permisos"
        description="Define qué módulos, acciones y datos sensibles puede ver o ejecutar cada perfil del taller."
        action={
          <Button onClick={() => setRoleModalState({ open: true })}>
            <Plus className="size-4" /> Nuevo rol
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Columna izquierda: Lista de Roles */}
        <div className="space-y-3 lg:col-span-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Perfiles del sistema ({roles.length})
          </h2>

          <div className="space-y-2.5">
            {roles.map((role) => {
              const isSelected = activeRole?.id === role.id;
              return (
                <div
                  key={role.id}
                  onClick={() => setSelectedRoleId(role.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      setSelectedRoleId(role.id);
                    }
                  }}
                  className={cn(
                    "cursor-pointer rounded-xl border p-3.5 transition-colors",
                    isSelected
                      ? "border-primary bg-primary/5 shadow-xs"
                      : "bg-card hover:bg-muted/40",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <Shield className="size-4 text-primary" />
                        <span className="font-semibold">{role.name}</span>
                        {role.isSystem && (
                          <Badge variant="secondary" className="text-[10px]">
                            Base
                          </Badge>
                        )}
                      </div>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        clave: {role.key}
                      </p>
                    </div>

                    <div
                      className="flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {role.key !== "admin" && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-7"
                          title="Editar nombre y descripción"
                          onClick={() =>
                            setRoleModalState({ open: true, editing: role })
                          }
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                      )}
                      {!role.isSystem && role.key !== "admin" && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-7 text-destructive"
                          title="Eliminar rol"
                          onClick={() => setDeleteTarget(role)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {role.description && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {role.description}
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Users className="size-3.5" /> {role.usersCount}{" "}
                      {role.usersCount === 1 ? "usuario" : "usuarios"}
                    </span>
                    <span className="font-medium text-foreground">
                      {role.permissions.length} / {catalog.length} permisos
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Columna derecha: Matriz de Permisos */}
        <div className="lg:col-span-8">
          {activeRole && (
            <RolePermissionsMatrixCard
              key={`${activeRole.id}-${activeRole.updatedAt}-${activeRole.permissions.join(",")}`}
              role={activeRole}
              catalog={catalog}
              isSaving={updatePermissionsMutation.isPending}
              onSave={async (permissions) => {
                try {
                  await updatePermissionsMutation.mutateAsync({
                    id: activeRole.id,
                    permissions,
                  });
                  toastSuccess(
                    `Permisos del rol "${activeRole.name}" actualizados.`,
                  );
                } catch (error) {
                  toastError(
                    getApiErrorMessage(
                      error,
                      "No se pudieron guardar los permisos.",
                    ),
                  );
                }
              }}
            />
          )}
        </div>
      </div>

      <RoleFormModal
        open={roleModalState.open}
        editing={roleModalState.editing}
        isSubmitting={
          createRoleMutation.isPending || updateRoleMutation.isPending
        }
        onClose={() => setRoleModalState({ open: false })}
        onSubmit={handleSaveRoleInfo}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="¿Eliminar rol personalizado?"
        description={
          deleteTarget
            ? `Se eliminará el rol "${deleteTarget.name}". Solo es posible si ningún usuario lo tiene asignado.`
            : undefined
        }
        confirmText="Eliminar rol"
        loading={deleteRoleMutation.isPending}
        onConfirm={handleDeleteRole}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};

const RolePermissionsMatrixCard: FC<{
  role: RoleItem;
  catalog: PermissionCatalogItem[];
  isSaving: boolean;
  onSave: (permissions: PermissionKey[]) => Promise<void>;
}> = ({ role, catalog, isSaving, onSave }) => {
  const isProtectedAdmin = role.key === "admin";
  const [selected, setSelected] = useState<Set<PermissionKey>>(
    () => new Set(role.permissions),
  );

  const originalKeyString = [...role.permissions].sort().join(",");
  const currentKeyString = [...selected].sort().join(",");
  const isDirty = !isProtectedAdmin && originalKeyString !== currentKeyString;

  const togglePermission = (key: PermissionKey, checked: boolean) => {
    if (isProtectedAdmin) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(key);
      } else {
        next.delete(key);
      }
      return next;
    });
  };

  const selectAll = () => {
    if (isProtectedAdmin) return;
    setSelected(new Set(catalog.map((c) => c.key)));
  };

  const clearAll = () => {
    if (isProtectedAdmin) return;
    setSelected(new Set());
  };

  // Agrupar catálogo por módulo
  const modulesMap = new Map<string, PermissionCatalogItem[]>();
  for (const item of catalog) {
    const group = modulesMap.get(item.module) ?? [];
    group.push(item);
    modulesMap.set(item.module, group);
  }

  return (
    <Card>
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-primary" /> Permisos de{" "}
              {role.name}
            </CardTitle>
            <CardDescription>
              {role.description ||
                "Selecciona las acciones autorizadas para los usuarios con este rol."}
            </CardDescription>
          </div>

          {!isProtectedAdmin && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={selectAll}
              >
                <CheckSquare className="size-4" /> Todos
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={clearAll}
              >
                <Square className="size-4" /> Ninguno
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={!isDirty || isSaving}
                onClick={() => onSave(Array.from(selected))}
              >
                <Save className="size-4" />{" "}
                {isSaving ? "Guardando..." : "Guardar permisos"}
              </Button>
            </div>
          )}
        </div>

        {isProtectedAdmin ? (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-900 dark:text-emerald-300">
            <Lock className="size-4 shrink-0" />
            <span>
              El rol <strong>Administrador</strong> conserva todos los permisos
              de forma permanente para evitar bloqueos accidentales del sistema.
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Activos:{" "}
              <strong className="text-foreground">{selected.size}</strong> de{" "}
              {catalog.length} permisos
            </span>
            {isDirty && (
              <Badge variant="default" className="text-[11px]">
                Tienes cambios sin guardar
              </Badge>
            )}
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-5">
        {Array.from(modulesMap.entries()).map(([moduleName, items]) => {
          const allModuleChecked = items.every((i) => selected.has(i.key));

          return (
            <section key={moduleName} className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {moduleName}
                </h3>
                {!isProtectedAdmin && (
                  <button
                    type="button"
                    className="text-xs text-primary hover:underline"
                    onClick={() => {
                      setSelected((prev) => {
                        const next = new Set(prev);
                        for (const item of items) {
                          if (allModuleChecked) next.delete(item.key);
                          else next.add(item.key);
                        }
                        return next;
                      });
                    }}
                  >
                    {allModuleChecked ? "Quitar grupo" : "Marcar grupo"}
                  </button>
                )}
              </div>

              <div className="divide-y rounded-lg border">
                {items.map((perm) => {
                  const checked = selected.has(perm.key);
                  return (
                    <label
                      key={perm.key}
                      className={cn(
                        "flex items-start gap-3 p-3 transition-colors",
                        isProtectedAdmin
                          ? "cursor-default opacity-85"
                          : "cursor-pointer hover:bg-muted/30",
                      )}
                    >
                      <Checkbox
                        checked={checked}
                        disabled={isProtectedAdmin}
                        onCheckedChange={(val) =>
                          togglePermission(perm.key, Boolean(val))
                        }
                        className="mt-0.5"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium leading-none">
                            {perm.label}
                          </span>
                          <span className="font-mono text-[10px] text-muted-foreground">
                            {perm.key}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {perm.description}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>
          );
        })}
      </CardContent>
    </Card>
  );
};

const RoleFormInner: FC<{
  editing?: RoleItem;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    name: string;
    description: string | null;
  }) => Promise<void>;
}> = ({ editing, isSubmitting, onClose, onSubmit }) => {
  const [name, setName] = useState(editing?.name ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("El nombre del rol debe tener al menos 2 caracteres.");
      return;
    }
    setError(null);
    await onSubmit({
      name: trimmed,
      description: description.trim() || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field data-invalid={Boolean(error)}>
        <FieldLabel>Nombre del rol *</FieldLabel>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej. Jefe de Taller, Cajero, Ayudante..."
        />
        {error && <FieldError errors={[{ message: error }]} />}
      </Field>

      <Field>
        <FieldLabel>Descripción (opcional)</FieldLabel>
        <Textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe brevemente las funciones de este rol..."
        />
      </Field>

      <FormActions>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Guardando..."
            : editing
              ? "Guardar cambios"
              : "Crear rol"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
      </FormActions>
    </form>
  );
};

const RoleFormModal: FC<{
  open: boolean;
  editing?: RoleItem;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    name: string;
    description: string | null;
  }) => Promise<void>;
}> = ({ open, editing, isSubmitting, onClose, onSubmit }) => {
  return (
    <Dialog
      open={open}
      onOpenChange={isSubmitting ? undefined : (o) => !o && onClose()}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editing ? `Editar rol: ${editing.name}` : "Crear nuevo rol"}
          </DialogTitle>
          <DialogDescription>
            {editing
              ? "Actualiza el nombre visible y la descripción del perfil."
              : "Una vez creado el rol podrás marcar exactamente qué permisos tendrá en la matriz."}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <RoleFormInner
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
