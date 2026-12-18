import { format } from "date-fns";
import { th } from "date-fns/locale";

function toDate(value: string | number | Date | null | undefined) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatThaiDateTime(value: string | number | Date | null | undefined) {
  const d = toDate(value);
  return d ? format(d, "d MMM yy · HH:mm", { locale: th }) : "-";
}

export function formatThaiDate(value: string | number | Date | null | undefined) {
  const d = toDate(value);
  return d ? format(d, "d MMMM yyyy", { locale: th }) : "-";
}

export function toDateTimeInput(value: string | number | Date | null | undefined) {
  const d = toDate(value) || new Date();
  return format(d, "yyyy-MM-dd'T'HH:mm");
}
