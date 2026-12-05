import { format, formatDistanceToNowStrict, isValid } from "date-fns";
import { fr } from "date-fns/locale";

export function formatMoney(amount: number, currency: string = "EUR") {
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  } else if (currency === "DZD") {
    return new Intl.NumberFormat("fr-DZ", {
      style: "currency",
      currency: "DZD",
    }).format(amount);
  } else {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  }
}

export function relativeDate(from: Date) {
  return formatDistanceToNowStrict(from, { addSuffix: true, locale: fr });
}

export function toSlug(str: string) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ /g, "-")
    .replace(/[^\w-]+/g, "");
}

export function truncateText(text: string, maxLength: number) {
  if (!text) return "";
  return text.length > maxLength ? text.slice(0, maxLength) + "…" : text;
}

export function formatTableDate(date: string | Date | undefined) {
  if (!date) return "Date à confirmer";
  const parsed = typeof date === "string" ? new Date(date) : date;
  if (!isValid(parsed)) return "Date à confirmer";
  return format(parsed, "EEEE d MMMM 'à' HH:mm", { locale: fr });
}

export function formatShortTableDate(date: string | Date | undefined) {
  if (!date) return "";
  const parsed = typeof date === "string" ? new Date(date) : date;
  if (!isValid(parsed)) return "";
  return format(parsed, "EEE d MMM 'à' HH:mm", { locale: fr });
}

export function toDateTimeLocal(date: string | Date | undefined) {
  if (!date) return "";
  const parsed = typeof date === "string" ? new Date(date) : date;
  if (!isValid(parsed)) return "";

  const pad = (value: number) => String(value).padStart(2, "0");

  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(
    parsed.getDate(),
  )}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
}

export function formatDuration(minutes: number | undefined) {
  if (!minutes) return "";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (hours === 0) return `${minutes} min`;
  if (rest === 0) return `${hours} h`;
  return `${hours} h ${rest} min`;
}
