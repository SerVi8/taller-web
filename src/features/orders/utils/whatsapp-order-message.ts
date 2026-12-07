import { formatMoney } from "@/lib/utils";
import type { WorkOrder } from "../model/order.types";

/**
 * Normaliza un teléfono boliviano para enlaces wa.me (código país 591).
 */
export function formatBoliviaWhatsAppPhone(
  rawPhone: string | null | undefined,
): string | null {
  if (!rawPhone) return null;
  let digits = rawPhone.replace(/\D/g, "");
  if (!digits) return null;

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }
  if (digits.length === 9 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  if (digits.length === 8) {
    return `591${digits}`;
  }
  if (digits.length >= 10) {
    return digits;
  }

  return null;
}

export interface OrderWhatsAppPayload {
  phone: string | null;
  label: string;
  text: string;
  url: string | null;
}

function formatVehicleLabel(order: WorkOrder): string {
  const model = order.vehicle?.model?.trim();
  const plate = order.vehicle?.plate?.trim();
  if (model && plate) return `${model} (${plate})`;
  return plate || model || "su vehículo";
}

function buildItemsSummaryLines(order: WorkOrder): string[] {
  const lines: string[] = [];

  for (const srv of order.services ?? []) {
    const name = srv.title?.trim() || srv.description.trim();
    lines.push(`• ${name}: ${formatMoney(srv.price)}`);
  }

  for (const item of order.items ?? []) {
    const qty = Number(item.quantity ?? 0);
    const subtotal = qty * Number(item.unitPrice ?? 0);
    const name = item.product?.name ?? `Producto #${item.productId}`;
    lines.push(`• ${name} (${qty}): ${formatMoney(subtotal)}`);
  }

  return lines;
}

export function buildOrderWhatsAppPayload(
  order: WorkOrder,
): OrderWhatsAppPayload {
  const phone = formatBoliviaWhatsAppPhone(order.client?.phone);
  const clientName = order.client?.name?.trim() || "estimado cliente";
  const vehicle = formatVehicleLabel(order);
  const totalStr = formatMoney(order.total);

  let label: string;
  let text: string;

  switch (order.status) {
    case "pending_approval": {
      label = "Enviar proforma por WhatsApp";
      const detailLines = buildItemsSummaryLines(order);
      const parts = [
        `Hola *${clientName}*, le saludamos de *Lubrillantas Sucre*.`,
        `Le enviamos el presupuesto de su vehículo *${vehicle}* (Orden *${order.code}*):`,
      ];
      if (order.diagnosis?.trim()) {
        parts.push(`*Diagnóstico:* ${order.diagnosis.trim()}`);
      }
      if (detailLines.length > 0) {
        parts.push("", "*Detalle:*", ...detailLines);
      }
      if (Number(order.discount ?? 0) > 0) {
        parts.push(`Descuento aplicado: -${formatMoney(order.discount)}`);
      }
      parts.push(
        "",
        `*Total estimado: ${totalStr}*`,
        "¿Nos confirma su aprobación para iniciar el trabajo?",
      );
      text = parts.join("\n");
      break;
    }

    case "waiting_parts": {
      label = "Avisar espera de repuestos";
      text = [
        `Hola *${clientName}*, le informamos desde *Lubrillantas Sucre* que la orden *${order.code}* de su vehículo *${vehicle}* se encuentra momentáneamente en espera de repuestos.`,
        "Le avisaremos en cuanto retomemos el trabajo.",
      ].join("\n");
      break;
    }

    case "in_progress": {
      label = "Enviar avance por WhatsApp";
      text = [
        `Hola *${clientName}*, le saludamos de *Lubrillantas Sucre*.`,
        `Su vehículo *${vehicle}* (Orden *${order.code}*) se encuentra actualmente en taller en proceso de atención.`,
        "Le avisaremos apenas esté listo para recoger.",
      ].join("\n");
      break;
    }

    case "completed": {
      label = "Avisar vehículo listo";
      const kmOut =
        order.mileageOut !== null
          ? ` (${order.mileageOut.toLocaleString("es-BO")} km)`
          : "";
      const parts = [
        `Hola *${clientName}*, le avisamos de *Lubrillantas Sucre* que su vehículo *${vehicle}*${kmOut} de la orden *${order.code}* *ya está terminado y listo para recoger*.`,
        `*Total de la orden: ${totalStr}*`,
      ];
      if (order.recommendations?.trim()) {
        parts.push(`*Recomendación:* ${order.recommendations.trim()}`);
      }
      parts.push("Lo esperamos en Av. Juana Azurduy (Barrio Magisterio).");
      text = parts.join("\n");
      break;
    }

    case "delivered": {
      label = "Enviar resumen por WhatsApp";
      const kmOut =
        order.mileageOut !== null
          ? ` con *${order.mileageOut.toLocaleString("es-BO")} km*`
          : "";
      const parts = [
        `¡Gracias por su preferencia, *${clientName}*! Desde *Lubrillantas Sucre* confirmamos la entrega de su vehículo *${vehicle}*${kmOut} (Orden *${order.code}*, Total *${totalStr}*).`,
      ];
      if (order.recommendations?.trim()) {
        parts.push(
          `*Recomendación para su próximo servicio:* ${order.recommendations.trim()}`,
        );
      }
      text = parts.join("\n");
      break;
    }

    case "cancelled": {
      label = "Notificar por WhatsApp";
      text = `Hola *${clientName}*, le confirmamos desde *Lubrillantas Sucre* que la orden *${order.code}* de su vehículo *${vehicle}* fue cancelada.`;
      break;
    }

    case "open":
    case "diagnosis":
    default: {
      label = "Escribir por WhatsApp";
      const parts = [
        `Hola *${clientName}*, le saludamos de *Lubrillantas Sucre*.`,
        `Registramos el ingreso de su vehículo *${vehicle}* bajo la orden *${order.code}* (${order.mileageIn.toLocaleString("es-BO")} km).`,
      ];
      if (order.diagnosis?.trim()) {
        parts.push(`*Diagnóstico preliminar:* ${order.diagnosis.trim()}`);
      }
      text = parts.join("\n");
      break;
    }
  }

  return {
    phone,
    label,
    text,
    url: phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
      : null,
  };
}
