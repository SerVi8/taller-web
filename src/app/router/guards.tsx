import { ShieldAlert } from "lucide-react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import type { PermissionKey } from "@/features/auth/model/auth.types";

const PageLoader = () => {
  return (
    <div className="h-dvh flex flex-col space-y-6 justify-center items-center">
      <h1 className="uppercase text-6xl font-black">
        Lubri<span className="text-primary">llantas</span>
      </h1>
      <span className="font-semibold text-muted-foreground animate-pulse">
        Iniciando sistema...
      </span>
    </div>
  );
};

export function ProtectedRoute() {
  const location = useLocation();

  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <PageLoader />;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <Outlet />;
}

export function PermissionRoute({ permission }: { permission: PermissionKey }) {
  const navigate = useNavigate();
  const { can } = usePermissions();

  if (!can(permission)) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center space-y-4 rounded-xl border bg-card p-8 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="size-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">Acceso restringido</h2>
          <p className="text-sm text-muted-foreground">
            Tu perfil actual no tiene habilitado el permiso necesario para ver este módulo.
          </p>
        </div>
        <Button variant="outline" onClick={() => navigate("/admin")}>
          Volver al panel principal
        </Button>
      </div>
    );
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const location = useLocation();
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <PageLoader />;
  if (isAuthenticated) {
    const from =
      (location.state as { from?: Location })?.from?.pathname ?? "/admin";
    return <Navigate to={from} replace />;
  }

  return <Outlet />;
}
