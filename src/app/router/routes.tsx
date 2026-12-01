import { Navigate, type RouteObject } from "react-router-dom";
import { AdminLayout } from "../layouts/AdminLayout";
import { HomePage } from "@/features/home/pages/HomePage";
import AuthLayout from "../layouts/AuthLayout";
import { LoginPage } from "@/features/auth/pages/LoginPage";
import {
  PermissionRoute,
  ProtectedRoute,
  PublicOnlyRoute,
} from "./guards";
import { ClientsPage } from "@/features/clients/pages/ClientsPage";
import { ProductPage } from "@/features/inventory/pages/ProductsPage";
import { StockMovementsPage } from "@/features/inventory/pages/StockMovementsPage";
import { OrdersPage } from "@/features/orders/pages/OrdersPage";
import { CreateOrderPage } from "@/features/orders/pages/CreateOrderPage";
import { OrderWorkspacePage } from "@/features/orders/pages/OrderWorkspacePage";
import { UsersPage } from "@/features/users/pages/UsersPage";
import { RolesPermissionsPage } from "@/features/roles/pages/RolesPermissionsPage";
import { ServicesPage } from "@/features/services/pages/ServicesPage";
import { ExpensesPage } from "@/features/expenses/pages/ExpensesPage";
import { ServicesReportPage } from "@/features/reports/pages/ServicesReportPage";
import { IncomeReportPage } from "@/features/reports/pages/IncomeReportPage";
import { VehiclesPage } from "@/features/vehicles/pages/VehiclesPage";
import { VehicleClinicalPage } from "@/features/vehicles/pages/VehicleClinicalPage";

export const routes: RouteObject[] = [
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        path: "/login",
        element: <AuthLayout />,
        children: [
          {
            index: true,
            element: <LoginPage />,
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/admin",
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: <HomePage />,
          },
          {
            path: "orders",
            element: <PermissionRoute permission="orders.view" />,
            children: [
              {
                index: true,
                element: <OrdersPage />,
              },
              {
                path: "new",
                element: <PermissionRoute permission="orders.manage" />,
                children: [
                  {
                    index: true,
                    element: <CreateOrderPage />,
                  },
                ],
              },
              {
                path: ":code",
                element: <OrderWorkspacePage />,
              },
            ],
          },
          {
            path: "clients",
            element: <PermissionRoute permission="clients.view" />,
            children: [
              {
                index: true,
                element: <ClientsPage />,
              },
            ],
          },
          {
            path: "vehicles",
            element: <PermissionRoute permission="clients.view" />,
            children: [
              {
                index: true,
                element: <VehiclesPage />,
              },
              {
                path: ":plate",
                element: <VehicleClinicalPage />,
              },
            ],
          },
          {
            path: "users",
            element: <PermissionRoute permission="users.manage" />,
            children: [
              {
                index: true,
                element: <UsersPage />,
              },
            ],
          },
          {
            path: "roles",
            element: <PermissionRoute permission="users.manage" />,
            children: [
              {
                index: true,
                element: <RolesPermissionsPage />,
              },
            ],
          },
          {
            path: "services",
            element: <PermissionRoute permission="services.view" />,
            children: [
              {
                index: true,
                element: <ServicesPage />,
              },
            ],
          },
          {
            path: "expenses",
            element: <PermissionRoute permission="expenses.manage" />,
            children: [
              {
                index: true,
                element: <ExpensesPage />,
              },
            ],
          },
          {
            path: "reports",
            children: [
              {
                index: true,
                element: <Navigate to="income" replace />,
              },
              {
                path: "income",
                element: <PermissionRoute permission="reports.income" />,
                children: [
                  {
                    index: true,
                    element: <IncomeReportPage />,
                  },
                ],
              },
              {
                path: "services",
                element: <PermissionRoute permission="reports.services" />,
                children: [
                  {
                    index: true,
                    element: <ServicesReportPage />,
                  },
                ],
              },
            ],
          },
          {
            path: "inventory",
            element: <PermissionRoute permission="inventory.view" />,
            children: [
              {
                path: "products",
                element: <ProductPage />,
              },
              {
                path: "movements",
                element: <StockMovementsPage />,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to={"/admin"} replace />,
  },
];
