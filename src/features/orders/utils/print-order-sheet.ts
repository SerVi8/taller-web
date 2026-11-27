import { format } from "date-fns";
import { formatMoney } from "@/lib/utils";
import {
  WORK_ORDER_STATUS_LABELS,
  type WorkOrder,
  type WorkOrderStatus,
} from "../model/order.types";

function escapeHtml(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function isProformaStatus(status: WorkOrderStatus): boolean {
  return (
    status === "open" ||
    status === "diagnosis" ||
    status === "pending_approval"
  );
}

export interface UnifiedOrderLine {
  index: number;
  kind: "service" | "product";
  code: string;
  title: string;
  subtitle?: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  subtotal: number;
}

export function buildUnifiedOrderLines(order: WorkOrder): UnifiedOrderLine[] {
  const lines: UnifiedOrderLine[] = [];
  let idx = 1;

  for (const srv of order.services ?? []) {
    const cleanTitle = srv.title?.trim() || "";
    const cleanDesc = srv.description?.trim() || "";
    const hasDistinctDesc =
      cleanTitle &&
      cleanDesc &&
      cleanTitle.toLowerCase() !== cleanDesc.toLowerCase();

    const price = Number(srv.price ?? 0);
    lines.push({
      index: idx++,
      kind: "service",
      code: "SERV",
      title: cleanTitle || cleanDesc || "Servicio de taller",
      subtitle: hasDistinctDesc ? cleanDesc : undefined,
      quantity: 1,
      unit: "Serv.",
      unitPrice: price,
      subtotal: price,
    });
  }

  for (const item of order.items ?? []) {
    const qty = Number(item.quantity ?? 0);
    const unitPrice = Number(item.unitPrice ?? 0);
    lines.push({
      index: idx++,
      kind: "product",
      code: item.product?.sku || "REP",
      title: item.product?.name ?? `Producto #${item.productId}`,
      quantity: qty,
      unit: item.product?.unit || "Unid.",
      unitPrice,
      subtotal: qty * unitPrice,
    });
  }

  return lines;
}

/**
 * Genera e imprime un documento limpio de 1 sola hoja (estilo Proforma / Nota de Orden)
 * dentro de un iframe aislado para evitar que se repitan encabezados fijos o se divida mal.
 */
export function printWorkOrderSheet(order: WorkOrder): void {
  const lines = buildUnifiedOrderLines(order);
  const servicesSubtotal = (order.services ?? []).reduce(
    (sum, s) => sum + Number(s.price ?? 0),
    0,
  );
  const itemsSubtotal = (order.items ?? []).reduce(
    (sum, i) => sum + Number(i.quantity ?? 0) * Number(i.unitPrice ?? 0),
    0,
  );
  const subtotal = servicesSubtotal + itemsSubtotal;
  const discount = Number(order.discount ?? 0);

  const isProforma = isProformaStatus(order.status);
  const docHeading = isProforma ? "PROFORMA / COTIZACIÓN" : "ORDEN DE TRABAJO";
  const statusLabel = WORK_ORDER_STATUS_LABELS[order.status] ?? order.status;

  const openedDate = format(new Date(order.openedAt), "dd/MM/yyyy HH:mm");
  const closedDate = order.deliveredAt
    ? format(new Date(order.deliveredAt), "dd/MM/yyyy HH:mm")
    : order.completedAt
      ? format(new Date(order.completedAt), "dd/MM/yyyy HH:mm")
      : null;

  const vehicleLabel =
    [order.vehicle?.model, order.vehicle?.year, order.vehicle?.color]
      .filter(Boolean)
      .join(" · ") || "—";

  const mileageLabel =
    order.mileageOut !== null
      ? `${order.mileageIn.toLocaleString("es-BO")} → ${order.mileageOut.toLocaleString("es-BO")} km`
      : `${order.mileageIn.toLocaleString("es-BO")} km`;

  // Ajuste automático de densidad para asegurar que entre en una sola hoja
  const densityClass =
    lines.length > 14
      ? "density-ultra"
      : lines.length > 9
        ? "density-compact"
        : "density-normal";

  const rowsHtml =
    lines.length === 0
      ? `<tr><td colspan="7" class="empty-row">Sin servicios ni repuestos registrados.</td></tr>`
      : lines
          .map(
            (line) => `
          <tr>
            <td class="col-center">${line.index}</td>
            <td class="col-code">${escapeHtml(line.code)}</td>
            <td>
              <span class="item-title">${escapeHtml(line.title)}</span>
              ${
                line.subtitle
                  ? `<span class="item-sub"> — ${escapeHtml(line.subtitle)}</span>`
                  : ""
              }
            </td>
            <td class="col-center">${escapeHtml(line.quantity)}</td>
            <td class="col-center">${escapeHtml(line.unit)}</td>
            <td class="col-right">${escapeHtml(formatMoney(line.unitPrice))}</td>
            <td class="col-right font-semi">${escapeHtml(formatMoney(line.subtotal))}</td>
          </tr>`,
          )
          .join("");

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(order.code)} - Lubrillantas Sucre</title>
  <style>
    @page {
      size: letter portrait;
      margin: 8mm 10mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      width: 100%;
      background: #ffffff;
      color: #111827;
      font-family: "Segoe UI", system-ui, -apple-system, Arial, sans-serif;
      font-size: 11px;
      line-height: 1.35;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet {
      width: 100%;
      max-width: 196mm;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
      page-break-inside: avoid;
      break-inside: avoid;
    }

    /* Ajustes de densidad automáticos para mantener 1 sola página */
    .density-compact { font-size: 10.2px; gap: 6px; }
    .density-ultra { font-size: 9.4px; gap: 5px; }

    /* Encabezado estilo Proforma Lubrillantas */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: stretch;
      gap: 12px;
      border-bottom: 2px solid #15803d;
      padding-bottom: 7px;
    }
    .brand-box {
      flex: 1;
    }
    .brand-name {
      font-size: 19px;
      font-weight: 800;
      letter-spacing: 0.4px;
      color: #14532d;
      line-height: 1.1;
    }
    .brand-sub {
      font-size: 9.5px;
      font-weight: 600;
      color: #374151;
      margin-top: 3px;
    }
    .brand-meta {
      font-size: 9px;
      color: #6b7280;
      margin-top: 2px;
    }
    .doc-box {
      min-width: 195px;
      border: 1.5px solid #15803d;
      border-radius: 6px;
      overflow: hidden;
      text-align: center;
    }
    .doc-box-title {
      background: #15803d;
      color: #ffffff;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.5px;
      padding: 3px 8px;
    }
    .doc-box-body {
      padding: 4px 8px;
      background: #f0fdf4;
    }
    .doc-code {
      font-family: Consolas, monospace;
      font-size: 14px;
      font-weight: 800;
      color: #111827;
    }
    .doc-meta {
      font-size: 9px;
      color: #4b5563;
      margin-top: 1px;
    }

    /* Ficha Cliente / Vehículo estilo tabla proforma */
    .info-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #d1d5db;
    }
    .info-table th {
      background: #f3f4f6;
      color: #4b5563;
      font-size: 8.8px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      text-align: left;
      padding: 3px 6px;
      border: 1px solid #d1d5db;
    }
    .info-table td {
      padding: 4px 6px;
      border: 1px solid #d1d5db;
      font-weight: 500;
      color: #111827;
    }
    .mono {
      font-family: Consolas, monospace;
      font-weight: 700;
    }

    /* Bloque técnico compacto */
    .tech-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
    }
    .tech-card {
      border: 1px solid #d1d5db;
      border-radius: 4px;
      padding: 4px 7px;
      background: #fafafa;
    }
    .tech-label {
      font-size: 8.5px;
      font-weight: 700;
      text-transform: uppercase;
      color: #6b7280;
      margin-bottom: 1px;
    }
    .tech-text {
      font-size: 10px;
      color: #1f2937;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .density-ultra .tech-text {
      -webkit-line-clamp: 1;
    }

    /* Tabla unificada de ítems y servicios */
    .items-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #cbd5e1;
    }
    .items-table thead th {
      background: #14532d;
      color: #ffffff;
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      padding: 4px 6px;
      border: 1px solid #14532d;
    }
    .items-table tbody td {
      padding: 4px 6px;
      border-bottom: 1px solid #e5e7eb;
      border-left: 1px solid #e5e7eb;
      border-right: 1px solid #e5e7eb;
      vertical-align: top;
    }
    .density-compact .items-table tbody td { padding: 3px 5px; }
    .density-ultra .items-table tbody td { padding: 2px 4px; }
    .items-table tbody tr:nth-child(even) {
      background: #f9fafb;
    }
    .col-center { text-align: center; }
    .col-right { text-align: right; white-space: nowrap; }
    .col-code {
      font-family: Consolas, monospace;
      font-size: 9.2px;
      color: #374151;
      white-space: nowrap;
    }
    .item-title { font-weight: 600; color: #111827; }
    .item-sub { color: #4b5563; font-size: 9.5px; }
    .font-semi { font-weight: 600; }
    .empty-row {
      text-align: center;
      color: #6b7280;
      padding: 10px !important;
    }

    /* Pie: notas + totales */
    .footer-grid {
      display: grid;
      grid-template-columns: 1.35fr 0.85fr;
      gap: 10px;
      align-items: start;
      margin-top: 2px;
    }
    .notes-box {
      border: 1px solid #d1d5db;
      border-radius: 4px;
      padding: 5px 7px;
      min-height: 54px;
      font-size: 9.5px;
      color: #374151;
    }
    .notes-line + .notes-line {
      margin-top: 3px;
    }
    .totals-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #cbd5e1;
    }
    .totals-table td {
      padding: 3.5px 7px;
      border-bottom: 1px solid #e5e7eb;
      font-size: 10px;
    }
    .totals-table tr.grand-total td {
      background: #f0fdf4;
      border-top: 1.5px solid #15803d;
      border-bottom: none;
      font-size: 12px;
      font-weight: 800;
      color: #14532d;
      padding: 5px 7px;
    }
    .discount-row td {
      color: #dc2626;
    }

    /* Firmas al pie en la misma hoja */
    .signatures {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 36px;
      margin-top: 22px;
      padding: 0 20px;
    }
    .density-compact .signatures { margin-top: 14px; }
    .density-ultra .signatures { margin-top: 10px; }
    .sig-line {
      border-top: 1px solid #6b7280;
      text-align: center;
      padding-top: 3px;
      font-size: 9px;
      color: #4b5563;
    }
  </style>
</head>
<body>
  <div class="sheet ${densityClass}">
    <header class="header">
      <div class="brand-box">
        <div class="brand-name">LUBRILLANTAS SUCRE</div>
        <div class="brand-sub">
          Alineado · Balanceado · Taller Mecánico · Venta y montaje de llantas · Cambio de aceite · Escaneado
        </div>
        <div class="brand-meta">
          Av. Juana Azurduy (Barrio Magisterio) · Sucre, Bolivia
        </div>
      </div>

      <div class="doc-box">
        <div class="doc-box-title">${escapeHtml(docHeading)}</div>
        <div class="doc-box-body">
          <div class="doc-code">${escapeHtml(order.code)}</div>
          <div class="doc-meta">Estado: ${escapeHtml(statusLabel)}</div>
        </div>
      </div>
    </header>

    <table class="info-table">
      <tr>
        <th style="width: 34%">Cliente</th>
        <th style="width: 18%">Teléfono</th>
        <th style="width: 26%">Fecha Ingreso</th>
        <th style="width: 22%">${closedDate ? "Fecha Cierre" : "Ciudad"}</th>
      </tr>
      <tr>
        <td>${escapeHtml(order.client?.name || "—")}</td>
        <td>${escapeHtml(order.client?.phone || "—")}</td>
        <td>${escapeHtml(openedDate)}</td>
        <td>${escapeHtml(closedDate || "Sucre")}</td>
      </tr>
      <tr>
        <th>Vehículo</th>
        <th>Placa</th>
        <th>Kilometraje</th>
        <th>Correo</th>
      </tr>
      <tr>
        <td>${escapeHtml(vehicleLabel)}</td>
        <td class="mono">${escapeHtml(order.vehicle?.plate || "—")}</td>
        <td>${escapeHtml(mileageLabel)}</td>
        <td>${escapeHtml(order.client?.email || "—")}</td>
      </tr>
    </table>

    <div class="tech-grid">
      <div class="tech-card">
        <div class="tech-label">Motivo de Ingreso / Solicitud</div>
        <div class="tech-text">${escapeHtml(order.complaint || "—")}</div>
      </div>
      <div class="tech-card">
        <div class="tech-label">Diagnóstico Técnico</div>
        <div class="tech-text">${escapeHtml(order.diagnosis || "Pendiente / Según revisión en taller")}</div>
      </div>
    </div>

    <table class="items-table">
      <thead>
        <tr>
          <th style="width: 5%">#</th>
          <th style="width: 13%">Código</th>
          <th style="width: 44%; text-align: left">Descripción (Servicios y Repuestos)</th>
          <th style="width: 7%">Cant.</th>
          <th style="width: 8%">Unid.</th>
          <th style="width: 11%; text-align: right">P. Unit.</th>
          <th style="width: 12%; text-align: right">Total</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="footer-grid">
      <div class="notes-box">
        ${
          order.observations
            ? `<div class="notes-line"><strong>Observaciones:</strong> ${escapeHtml(order.observations)}</div>`
            : ""
        }
        ${
          order.recommendations
            ? `<div class="notes-line"><strong>Recomendaciones:</strong> ${escapeHtml(order.recommendations)}</div>`
            : ""
        }
        ${
          !order.observations && !order.recommendations
            ? `<div class="notes-line">${
                isProforma
                  ? "Cotización sujeta a verificación física del vehículo en taller."
                  : "Gracias por su preferencia. Conserve este comprobante para su historial de mantenimiento."
              }</div>`
            : ""
        }
      </div>

      <table class="totals-table">
        <tr>
          <td>Subtotal mano de obra:</td>
          <td class="col-right">${escapeHtml(formatMoney(servicesSubtotal))}</td>
        </tr>
        <tr>
          <td>Subtotal repuestos:</td>
          <td class="col-right">${escapeHtml(formatMoney(itemsSubtotal))}</td>
        </tr>
        ${
          discount > 0
            ? `<tr class="discount-row">
                <td>Subtotal:</td>
                <td class="col-right">${escapeHtml(formatMoney(subtotal))}</td>
              </tr>
              <tr class="discount-row">
                <td>Descuento:</td>
                <td class="col-right">- ${escapeHtml(formatMoney(discount))}</td>
              </tr>`
            : ""
        }
        <tr class="grand-total">
          <td>TOTAL (Bs.)</td>
          <td class="col-right">${escapeHtml(formatMoney(order.total))}</td>
        </tr>
      </table>
    </div>

    <div class="signatures">
      <div class="sig-line">Responsable Taller · Lubrillantas</div>
      <div class="sig-line">Conformidad Cliente (${escapeHtml(order.client?.name || "Firma")})</div>
    </div>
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
