import {
  ClipboardList,
  Users,
  Car,
  Package,
  Home,
  ShieldCheck,
  Wrench,
  Wallet,
  BarChart3,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type { PermissionKey } from "@/features/auth/model/auth.types";

export interface NavSubItem {
  title: string;
  url: string;
  permission?: PermissionKey;
}

export interface NavItem {
  title: string;
  icon: LucideIcon;
  url?: string;
  permission?: PermissionKey;
  items?: NavSubItem[];
}

export const mainNavigation: NavItem[] = [
  {
    title: "Inicio",
    url: "/admin",
    icon: Home,
  },
  {
    title: "Órdenes de trabajo",
    url: "/admin/orders",
    icon: ClipboardList,
    permission: "orders.view",
  },
  {
    title: "Clientes",
    url: "/admin/clients",
    icon: Users,
    permission: "clients.view",
  },
  {
    title: "Vehículos",
    url: "/admin/vehicles",
    icon: Car,
    permission: "clients.view",
  },
  {
    title: "Inventario",
    icon: Package,
    items: [
      {
        title: "Productos",
        url: "/admin/inventory/products",
        permission: "inventory.view",
      },
      {
        title: "Movimiento",
        url: "/admin/inventory/movements",
        permission: "inventory.view",
      },
    ],
  },
  {
    title: "Servicios",
    url: "/admin/services",
    icon: Wrench,
    permission: "services.view",
  },
  {
    title: "Gastos del mes",
    url: "/admin/expenses",
    icon: Wallet,
    permission: "expenses.manage",
  },
  {
    title: "Reportes",
    icon: BarChart3,
    items: [
      {
        title: "Ingresos y ganancias",
        url: "/admin/reports/income",
        permission: "reports.income",
      },
      {
        title: "Servicios más usados",
        url: "/admin/reports/services",
        permission: "reports.services",
      },
    ],
  },
  {
    title: "Seguridad",
    icon: ShieldCheck,
    items: [
      {
        title: "Usuarios",
        url: "/admin/users",
        permission: "users.manage",
      },
      {
        title: "Roles y permisos",
        url: "/admin/roles",
        permission: "users.manage",
      },
    ],
  },
];

export const secondaryNavigation = [];
