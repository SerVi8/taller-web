import { addDays, format } from "date-fns";
import { formatMoney } from "@/lib/utils";
import { WORK_ORDER_STATUS_LABELS } from "@/features/orders/model/order.types";
import type {
  IncomeGroupBy,
  IncomeReportResponse,
} from "../model/report.types";

const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export const GROUP_BY_LABELS: Record<IncomeGroupBy, string> = {
  day: "Por día",
  week: "Por semana",
  month: "Por mes",
};

export function formatPeriodBucketLabel(
  isoDate: string,
  groupBy: IncomeGroupBy,
): string {
  const base = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(base.getTime())) return isoDate;

  switch (groupBy) {
    case "day":
      return format(base, "dd/MM/yyyy");
    case "week": {
      const end = addDays(base, 6);
      return `Sem. ${format(base, "dd/MM")} – ${format(end, "dd/MM/yyyy")}`;
    }
    case "month":
      return `${MONTH_NAMES[base.getMonth()]} ${base.getFullYear()}`;
  }
}

function escapeHtml(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[;"\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportIncomeReportCsv(report: IncomeReportResponse): void {
  const { summary, series, orders, period } = report;
  const rows: Array<Array<string | number>> = [
    ["LUBRILLANTAS SUCRE - REPORTE DE INGRESOS Y GANANCIAS"],
    [
      "Desde",
      period.from || "Inicio",
      "Hasta",
      period.to || "Hoy",
      "Agrupación",
      GROUP_BY_LABELS[period.groupBy],
    ],
    [],
    ["RESUMEN GENERAL"],
    ["Órdenes cerradas", summary.ordersCount],
    ["Mano de obra (Bs.)", summary.servicesRevenue.toFixed(2)],
    ["Repuestos vendidos (Bs.)", summary.itemsRevenue.toFixed(2)],
    ["Descuentos (Bs.)", summary.totalDiscount.toFixed(2)],
    ["Ingreso neto cobrado (Bs.)", summary.netRevenue.toFixed(2)],
    ["Costo de repuestos usados (Bs.)", summary.itemsCost.toFixed(2)],
    ["Ganancia bruta sobre ventas (Bs.)", summary.grossProfit.toFixed(2)],
    ["Gastos operativos del período (Bs.)", (summary.expensesTotal ?? 0).toFixed(2)],
    ["Saldo / Utilidad neta final (Bs.)", (summary.netProfit ?? summary.grossProfit).toFixed(2)],
    ["Ticket promedio (Bs.)", summary.avgTicket.toFixed(2)],
    [],
    ["DESGLOSE POR PERÍODO"],
    [
      "Período",
      "Órdenes",
      "Mano de Obra (Bs.)",
      "Repuestos (Bs.)",
      "Descuentos (Bs.)",
      "Ingreso Neto (Bs.)",
      "Costo Repuestos (Bs.)",
      "Ganancia Bruta (Bs.)",
    ],
    ...series.map((b) => [
      formatPeriodBucketLabel(b.periodStart, period.groupBy),
      b.ordersCount,
      b.servicesRevenue.toFixed(2),
      b.itemsRevenue.toFixed(2),
      b.totalDiscount.toFixed(2),
      b.netRevenue.toFixed(2),
      b.itemsCost.toFixed(2),
      b.grossProfit.toFixed(2),
    ]),
    [],
    ["DETALLE DE ÓRDENES CERRADAS"],
    [
      "Código",
      "Fecha Cierre",
      "Estado",
      "Placa",
      "Vehículo",
      "Cliente",
      "Servicios (Bs.)",
      "Repuestos (Bs.)",
      "Descuento (Bs.)",
      "Total Neto (Bs.)",
      "Costo Repuestos (Bs.)",
      "Ganancia Bruta (Bs.)",
    ],
    ...orders.map((o) => [
      o.code,
      format(new Date(o.closedAt), "dd/MM/yyyy HH:mm"),
      WORK_ORDER_STATUS_LABELS[o.status] ?? o.status,
      o.vehiclePlate,
      o.vehicleModel || "",
      o.clientName,
      o.servicesRevenue.toFixed(2),
      o.itemsRevenue.toFixed(2),
      o.discount.toFixed(2),
      o.netTotal.toFixed(2),
      o.itemsCost.toFixed(2),
      o.grossProfit.toFixed(2),
    ]),
  ];

  const csvBody =
    "\uFEFFsep=;\n" +
    rows.map((r) => r.map(escapeCsvCell).join(";")).join("\n");

  const blob = new Blob([csvBody], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const stamp = format(new Date(), "yyyy-MM-dd");
  link.href = url;
  link.download = `reporte-ingresos-lubrillantas-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function printIncomeReportSheet(report: IncomeReportResponse): void {
  const { summary, series, period } = report;
  const periodLabel =
    period.from || period.to
      ? `${period.from || "Inicio"} al ${period.to || "Hoy"}`
      : "Histórico completo";

  const marginPct =
    summary.netRevenue > 0
      ? Math.round((summary.grossProfit / summary.netRevenue) * 100)
      : 0;

  const seriesRowsHtml =
    series.length === 0
      ? `<tr><td colspan="8" class="empty-row">Sin movimientos cerrados en este período.</td></tr>`
      : series
          .map(
            (b) => `
          <tr>
            <td>${escapeHtml(formatPeriodBucketLabel(b.periodStart, period.groupBy))}</td>
            <td class="col-center">${b.ordersCount}</td>
            <td class="col-right">${escapeHtml(formatMoney(b.servicesRevenue))}</td>
            <td class="col-right">${escapeHtml(formatMoney(b.itemsRevenue))}</td>
            <td class="col-right">${b.totalDiscount > 0 ? `- ${escapeHtml(formatMoney(b.totalDiscount))}` : "—"}</td>
            <td class="col-right font-semi">${escapeHtml(formatMoney(b.netRevenue))}</td>
            <td class="col-right">${escapeHtml(formatMoney(b.itemsCost))}</td>
            <td class="col-right font-semi profit">${escapeHtml(formatMoney(b.grossProfit))}</td>
          </tr>`,
          )
          .join("");

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Reporte de Ingresos - Lubrillantas Sucre</title>
  <style>
    @page { size: letter portrait; margin: 9mm 11mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background: #ffffff;
      color: #111827;
      font-family: "Segoe UI", system-ui, Arial, sans-serif;
      font-size: 10.5px;
      line-height: 1.35;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet { display: flex; flex-direction: column; gap: 10px; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #15803d;
      padding-bottom: 7px;
    }
    .brand { font-size: 18px; font-weight: 800; color: #14532d; }
    .sub { font-size: 9.5px; color: #4b5563; margin-top: 2px; }
    .meta-box {
      border: 1.5px solid #15803d;
      border-radius: 6px;
      overflow: hidden;
      text-align: right;
      min-width: 210px;
    }
    .meta-title {
      background: #15803d;
      color: #fff;
      font-weight: 700;
      font-size: 9.5px;
      padding: 3px 8px;
      text-align: center;
    }
    .meta-body { padding: 4px 8px; background: #f0fdf4; font-size: 9px; text-align: center; }
    .kpis {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
    }
    .kpi {
      border: 1px solid #d1d5db;
      border-radius: 5px;
      padding: 6px 8px;
      background: #f9fafb;
    }
    .kpi-highlight {
      border-color: #15803d;
      background: #f0fdf4;
    }
    .kpi-label { font-size: 8.5px; text-transform: uppercase; color: #6b7280; font-weight: 700; }
    .kpi-val { font-size: 13.5px; font-weight: 800; color: #111827; margin-top: 2px; }
    .kpi-highlight .kpi-val { color: #14532d; }
    .kpi-foot { font-size: 8.5px; color: #4b5563; margin-top: 1px; }
    table { width: 100%; border-collapse: collapse; border: 1px solid #cbd5e1; }
    thead th {
      background: #14532d;
      color: #fff;
      font-size: 8.8px;
      text-transform: uppercase;
      padding: 4px 6px;
      border: 1px solid #14532d;
      text-align: left;
    }
    tbody td, tfoot td {
      padding: 4px 6px;
      border: 1px solid #e5e7eb;
      font-size: 9.8px;
    }
    tbody tr:nth-child(even) { background: #f9fafb; }
    tfoot td {
      background: #f0fdf4;
      border-top: 1.5px solid #15803d;
      font-weight: 700;
    }
    .col-center { text-align: center; }
    .col-right { text-align: right; white-space: nowrap; }
    .font-semi { font-weight: 600; }
    .profit { color: #15803d; }
    .empty-row { text-align: center; color: #6b7280; padding: 12px !important; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">LUBRILLANTAS SUCRE</div>
        <div class="sub">Informe Administrativo de Ingresos, Costos de Inventario y Utilidad Bruta</div>
        <div class="sub">Emitido: ${escapeHtml(format(new Date(), "dd/MM/yyyy HH:mm"))}</div>
      </div>
      <div class="meta-box">
        <div class="meta-title">REPORTE DE INGRESOS</div>
        <div class="meta-body">
          <div><strong>Período:</strong> ${escapeHtml(periodLabel)}</div>
          <div><strong>Vista:</strong> ${escapeHtml(GROUP_BY_LABELS[period.groupBy])}</div>
        </div>
      </div>
    </div>

    <div class="kpis">
      <div class="kpi kpi-highlight">
        <div class="kpi-label">Ingreso Neto Total</div>
        <div class="kpi-val">${escapeHtml(formatMoney(summary.netRevenue))}</div>
        <div class="kpi-foot">${summary.ordersCount} órdenes · Prom. ${escapeHtml(formatMoney(summary.avgTicket))}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Mano de Obra</div>
        <div class="kpi-val">${escapeHtml(formatMoney(summary.servicesRevenue))}</div>
        <div class="kpi-foot">Servicios realizados</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Venta Repuestos</div>
        <div class="kpi-val">${escapeHtml(formatMoney(summary.itemsRevenue))}</div>
        <div class="kpi-foot">Costo stock: ${escapeHtml(formatMoney(summary.itemsCost))}</div>
      </div>
      <div class="kpi kpi-highlight">
        <div class="kpi-label">Ganancia Bruta (${marginPct}%)</div>
        <div class="kpi-val">${escapeHtml(formatMoney(summary.grossProfit))}</div>
        <div class="kpi-foot">Gastos op.: -${escapeHtml(formatMoney(summary.expensesTotal ?? 0))} · Saldo neto: ${escapeHtml(formatMoney(summary.netProfit ?? summary.grossProfit))}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Período (${escapeHtml(GROUP_BY_LABELS[period.groupBy])})</th>
          <th class="col-center">Órdenes</th>
          <th class="col-right">Mano Obra</th>
          <th class="col-right">Repuestos</th>
          <th class="col-right">Descuentos</th>
          <th class="col-right">Ingreso Neto</th>
          <th class="col-right">Costo Rep.</th>
          <th class="col-right">Ganancia Bruta</th>
        </tr>
      </thead>
      <tbody>
        ${seriesRowsHtml}
      </tbody>
      ${
        series.length > 0
          ? `<tfoot>
              <tr>
                <td>TOTAL PERÍODO</td>
                <td class="col-center">${summary.ordersCount}</td>
                <td class="col-right">${escapeHtml(formatMoney(summary.servicesRevenue))}</td>
                <td class="col-right">${escapeHtml(formatMoney(summary.itemsRevenue))}</td>
                <td class="col-right">${summary.totalDiscount > 0 ? `- ${escapeHtml(formatMoney(summary.totalDiscount))}` : "—"}</td>
                <td class="col-right">${escapeHtml(formatMoney(summary.netRevenue))}</td>
                <td class="col-right">${escapeHtml(formatMoney(summary.itemsCost))}</td>
                <td class="col-right profit">${escapeHtml(formatMoney(summary.grossProfit))}</td>
              </tr>
            </tfoot>`
          : ""
      }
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
