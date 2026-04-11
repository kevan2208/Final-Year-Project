export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function safeNumber(value: unknown, fallback = 0) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  return fallback;
}

export function safePercent(value: unknown, fallback = 0) {
  const number = safeNumber(value, fallback);
  return Number.isFinite(number) ? Math.max(0, Math.min(100, number)) : fallback;
}

export function hasMeaningfulValue(value: unknown) {
  return safeNumber(value, 0) > 0;
}

export function formatCurrency(value: unknown, currency = "MUR") {
  const amount = safeNumber(value, 0);

  return new Intl.NumberFormat("en-MU", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatPercent(value: unknown) {
  return `${Math.round(safePercent(value, 0))}%`;
}

export function monthKey(dateValue: string) {
  if (!dateValue) {
    return "";
  }

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}
