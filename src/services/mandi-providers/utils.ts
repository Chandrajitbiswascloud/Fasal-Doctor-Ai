import { DataFreshness } from "@/types/mandi";

/**
 * Calculates freshness of arrival date relative to current Indian Standard Time (IST) date.
 * Timezone-invariant local date comparison.
 */
export function evaluateFreshness(arrivalDateStr: string): DataFreshness {
  try {
    if (!arrivalDateStr) return "stale";

    let arrivalYear: number;
    let arrivalMonth: number;
    let arrivalDay: number;

    if (arrivalDateStr.includes("/")) {
      const parts = arrivalDateStr.split("/");
      if (parts.length === 3) {
        // DD/MM/YYYY
        arrivalDay = parseInt(parts[0], 10);
        arrivalMonth = parseInt(parts[1], 10) - 1;
        arrivalYear = parseInt(parts[2], 10);
      } else {
        const d = new Date(arrivalDateStr);
        arrivalDay = d.getDate();
        arrivalMonth = d.getMonth();
        arrivalYear = d.getFullYear();
      }
    } else if (arrivalDateStr.includes("-")) {
      const parts = arrivalDateStr.split("-");
      if (parts.length === 3) {
        // YYYY-MM-DD
        arrivalYear = parseInt(parts[0], 10);
        arrivalMonth = parseInt(parts[1], 10) - 1;
        arrivalDay = parseInt(parts[2], 10);
      } else {
        const d = new Date(arrivalDateStr);
        arrivalDay = d.getDate();
        arrivalMonth = d.getMonth();
        arrivalYear = d.getFullYear();
      }
    } else {
      const d = new Date(arrivalDateStr);
      arrivalDay = d.getDate();
      arrivalMonth = d.getMonth();
      arrivalYear = d.getFullYear();
    }

    const arrivalDate = new Date(arrivalYear, arrivalMonth, arrivalDay);
    if (isNaN(arrivalDate.getTime())) return "recent";

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const diffMs = today.getTime() - arrivalDate.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) return "today";
    if (diffDays === 1) return "yesterday";
    if (diffDays <= 4) return "recent";
    return "stale";
  } catch {
    return "recent";
  }
}

/**
 * Standardizes arrival date to YYYY-MM-DD format
 */
export function normalizeDate(dateStr: string): string {
  try {
    if (dateStr.includes("/")) {
      const parts = dateStr.split("/");
      if (parts.length === 3) {
        return `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
      }
    }
    return dateStr;
  } catch {
    return dateStr;
  }
}
