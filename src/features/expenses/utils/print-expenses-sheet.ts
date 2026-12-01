import { format } from "date-fns";
import { formatMoney } from "@/lib/utils";
import {
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_PAYMENT_LABELS,
  EXPENSE_TYPE_LABELS,
  type Expense,
  type ExpensesSummary,
} from "../model/expense.types";

function escapeHtml(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDateOnly(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return format(d, "dd/MM/yyyy");
}

export function printExpensesSheet(params: {
  periodLabel: string;
  summary: ExpensesSummary;
  expenses: Expense[];
}): void {
  const { periodLabel, summary, expenses } = params;

  const rowsHtml =
    expenses.length === 0
      ? `<tr><td colspan="6" class="empty-row">No hay gastos registrados en este período.</td></tr>`
      : expenses
          .map(
            (exp) => `
          <tr>
            <td>${escapeHtml(formatDateOnly(exp.expenseDate))}</td>
            <td>${escapeHtml(EXPENSE_CATEGORY_LABELS[exp.category] ?? exp.category)}</td>
            <td>${escapeHtml(EXPENSE_TYPE_LABELS[exp.type] ?? exp.type)}</td>
            <td>
              <span class="font-semi">${escapeHtml(exp.description)}</span>
              ${exp.notes ? `<span class="muted"> — ${escapeHtml(exp.notes)}</span>` : ""}
            </td>
            <td>${escapeHtml(EXPENSE_PAYMENT_LABELS[exp.paymentMethod] ?? exp.paymentMethod)}</td>
            <td class="col-right font-semi">${escapeHtml(formatMoney(exp.amount))}</td>
          </tr>`,
          )
          .join("");

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Gastos Operativos - Lubrillantas Sucre</title>
  <style>
    @page { size: letter portrait; margin: 9mm 11mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background: #fff;
      color: #111827;
      font-family: "Segoe UI", system-ui, Arial, sans-serif;
      font-size: 10.2px;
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
      min-width: 195px;
      text-align: center;
    }
    .meta-title { background: #15803d; color: #fff; font-weight: 700; font-size: 9.5px; padding: 3px 8px; }
    .meta-body { padding: 4px 8px; background: #f0fdf4; font-size: 9.5px; }
    .kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .kpi { border: 1px solid #d1d5db; border-radius: 5px; padding: 6px 8px; background: #f9fafb; }
    .kpi-label { font-size: 8.5px; text-transform: uppercase; color: #6b7280; font-weight: 700; }
    .kpi-val { font-size: 13.5px; font-weight: 800; color: #111827; margin-top: 2px; }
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
    tbody td, tfoot td { padding: 4px 6px; border: 1px solid #e5e7eb; font-size: 9.6px; vertical-align: top; }
    tbody tr:nth-child(even) { background: #f9fafb; }
    tfoot td { background: #fef2f2; border-top: 1.5px solid #dc2626; font-weight: 700; color: #991b1b; }
    .col-right { text-align: right; white-space: nowrap; }
    .font-semi { font-weight: 600; }
    .muted { color: #6b7280; font-size: 9px; }
    .empty-row { text-align: center; color: #6b7280; padding: 12px !important; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">LUBRILLANTAS SUCRE</div>
        <div class="sub">Control de Costos Fijos y Gastos Operativos del Taller</div>
        <div class="sub">Emitido: ${escapeHtml(format(new Date(), "dd/MM/yyyy HH:mm"))}</div>
      </div>
      <div class="meta-box">
        <div class="meta-title">GASTOS DEL PERÍODO</div>
        <div class="meta-body">
          <strong>${escapeHtml(periodLabel)}</strong>
        </div>
      </div>
    </div>

    <div class="kpis">
      <div class="kpi">
        <div class="kpi-label">Total Egresos (${summary.totalCount} reg.)</div>
        <div class="kpi-val">${escapeHtml(formatMoney(summary.totalAmount))}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Costos Fijos</div>
        <div class="kpi-val">${escapeHtml(formatMoney(summary.fixedAmount))}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Costos Variables</div>
        <div class="kpi-val">${escapeHtml(formatMoney(summary.variableAmount))}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width: 11%">Fecha</th>
          <th style="width: 21%">Categoría</th>
          <th style="width: 12%">Tipo</th>
          <th style="width: 34%">Descripción</th>
          <th style="width: 10%">Pago</th>
          <th style="width: 12%; text-align: right">Monto</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
      ${
        expenses.length > 0
          ? `<tfoot>
              <tr>
                <td colspan="5">TOTAL GASTOS REGISTRADOS</td>
                <td class="col-right">${escapeHtml(formatMoney(summary.totalAmount))}</td>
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
