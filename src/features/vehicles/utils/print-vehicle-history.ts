import { format } from "date-fns";
import { formatMoney } from "@/lib/utils";
import { WORK_ORDER_STATUS_LABELS } from "@/features/orders/model/order.types";
import type { VehicleClinicalHistoryResponse } from "../model/vehicle.types";

function escapeHtml(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function printVehicleClinicalSheet(
  data: VehicleClinicalHistoryResponse,
): void {
  const { vehicle, summary, orders } = data;
  const vehicleDesc =
    [vehicle.model, vehicle.year, vehicle.color].filter(Boolean).join(" · ") ||
    "Sin modelo especificado";

  const nonCancelledOrders = orders.filter((o) => o.status !== "cancelled");

  const ordersRowsHtml =
    nonCancelledOrders.length === 0
      ? `<tr><td colspan="6" class="empty-row">Sin intervenciones registradas para este vehículo.</td></tr>`
      : nonCancelledOrders
          .map((order) => {
            const srvNames = (order.services ?? [])
              .map((s) => s.title || s.description)
              .join("; ");
            const itemNames = (order.items ?? [])
              .map(
                (i) =>
                  `${Number(i.quantity)}x ${i.product?.name ?? `Prod #${i.productId}`}`,
              )
              .join("; ");
            const workSummary = [srvNames, itemNames]
              .filter(Boolean)
              .join(" | ");
            const kmText =
              order.mileageOut !== null
                ? `${order.mileageIn.toLocaleString("es-BO")} → ${order.mileageOut.toLocaleString("es-BO")}`
                : order.mileageIn.toLocaleString("es-BO");

            return `
              <tr>
                <td class="mono">${escapeHtml(order.code)}</td>
                <td>${escapeHtml(format(new Date(order.openedAt), "dd/MM/yyyy"))}</td>
                <td>${escapeHtml(kmText)} km</td>
                <td>
                  <div><strong>Motivo:</strong> ${escapeHtml(order.complaint)}</div>
                  ${order.diagnosis ? `<div class="muted"><strong>Diag.:</strong> ${escapeHtml(order.diagnosis)}</div>` : ""}
                  ${workSummary ? `<div class="muted"><strong>Trabajos:</strong> ${escapeHtml(workSummary)}</div>` : ""}
                </td>
                <td>${escapeHtml(WORK_ORDER_STATUS_LABELS[order.status] ?? order.status)}</td>
                <td class="col-right font-semi">${escapeHtml(formatMoney(order.total))}</td>
              </tr>`;
          })
          .join("");

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Ficha Clínica ${escapeHtml(vehicle.plate)} - Lubrillantas Sucre</title>
  <style>
    @page { size: letter portrait; margin: 9mm 11mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background: #fff;
      color: #111827;
      font-family: "Segoe UI", system-ui, Arial, sans-serif;
      font-size: 10px;
      line-height: 1.35;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet { display: flex; flex-direction: column; gap: 8px; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: stretch;
      border-bottom: 2px solid #15803d;
      padding-bottom: 6px;
    }
    .brand { font-size: 18px; font-weight: 800; color: #14532d; }
    .sub { font-size: 9px; color: #4b5563; margin-top: 2px; }
    .plate-box {
      border: 1.5px solid #15803d;
      border-radius: 6px;
      overflow: hidden;
      min-width: 180px;
      text-align: center;
    }
    .plate-title {
      background: #15803d;
      color: #fff;
      font-size: 9px;
      font-weight: 700;
      padding: 3px 8px;
    }
    .plate-val {
      background: #f0fdf4;
      padding: 4px 8px;
      font-family: Consolas, monospace;
      font-size: 16px;
      font-weight: 800;
    }
    .info-table, .history-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #cbd5e1;
    }
    .info-table th {
      background: #f3f4f6;
      font-size: 8.5px;
      text-transform: uppercase;
      color: #4b5563;
      padding: 3px 6px;
      border: 1px solid #d1d5db;
      text-align: left;
    }
    .info-table td {
      padding: 4px 6px;
      border: 1px solid #d1d5db;
      font-weight: 500;
    }
    .rec-box {
      border: 1px solid #f59e0b;
      background: #fffbeb;
      border-radius: 4px;
      padding: 5px 8px;
      font-size: 9.5px;
    }
    .history-table thead th {
      background: #14532d;
      color: #fff;
      font-size: 8.8px;
      text-transform: uppercase;
      padding: 4px 6px;
      border: 1px solid #14532d;
      text-align: left;
    }
    .history-table tbody td {
      padding: 4px 6px;
      border: 1px solid #e5e7eb;
      vertical-align: top;
    }
    .history-table tbody tr:nth-child(even) { background: #f9fafb; }
    .mono { font-family: Consolas, monospace; font-weight: 700; white-space: nowrap; }
    .muted { color: #4b5563; font-size: 9px; margin-top: 1px; }
    .col-right { text-align: right; white-space: nowrap; }
    .font-semi { font-weight: 600; }
    .empty-row { text-align: center; color: #6b7280; padding: 10px !important; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">LUBRILLANTAS SUCRE</div>
        <div class="sub">Historial Clínico y Mantenimiento Automotriz · Av. Juana Azurduy, Sucre</div>
        <div class="sub">Emitido: ${escapeHtml(format(new Date(), "dd/MM/yyyy HH:mm"))}</div>
      </div>
      <div class="plate-box">
        <div class="plate-title">FICHA CLÍNICA · PLACA</div>
        <div class="plate-val">${escapeHtml(vehicle.plate)}</div>
      </div>
    </div>

    <table class="info-table">
      <tr>
        <th style="width: 34%">Vehículo</th>
        <th style="width: 28%">Propietario Actual</th>
        <th style="width: 19%">Último Kilometraje</th>
        <th style="width: 19%">Visitas Registradas</th>
      </tr>
      <tr>
        <td>${escapeHtml(vehicleDesc)}</td>
        <td>${escapeHtml(vehicle.client?.name || "—")} (${escapeHtml(vehicle.client?.phone || "—")})</td>
        <td>${summary.lastMileage !== null ? `${summary.lastMileage.toLocaleString("es-BO")} km` : "—"}</td>
        <td>${summary.totalOrders} órdenes (${escapeHtml(formatMoney(summary.totalSpent))})</td>
      </tr>
    </table>

    ${
      summary.lastRecommendation
        ? `<div class="rec-box">
            <strong>Última recomendación registrada (${escapeHtml(summary.lastRecommendation.orderCode)}):</strong>
            ${escapeHtml(summary.lastRecommendation.text)}
          </div>`
        : ""
    }

    <table class="history-table">
      <thead>
        <tr>
          <th style="width: 12%">Orden</th>
          <th style="width: 11%">Fecha</th>
          <th style="width: 16%">Kilometraje</th>
          <th style="width: 41%">Detalle Clínico (Motivo, Diagnóstico y Trabajos)</th>
          <th style="width: 10%">Estado</th>
          <th style="width: 10%; text-align: right">Total</th>
        </tr>
      </thead>
      <tbody>
        ${ordersRowsHtml}
      </tbody>
    </table>
  </div>
</body>
</html>`;

  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.srcdoc = html;

  iframe.onload = () => {
    const win = iframe.contentWindow;
    if (!win) {
      iframe.remove();
      return;
    }
    win.focus();
    win.print();
    setTimeout(() => {
      iframe.remove();
    }, 2000);
  };

  document.body.appendChild(iframe);
}
