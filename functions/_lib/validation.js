export function parseNumeric(value, max, { minExclusive = false, integer = false, scale = 2 } = {}) {
  if (value === null || value === undefined || (typeof value === "string" && value.trim() === "")) return null;
  if (typeof value !== "number" && typeof value !== "string") return NaN;
  const number = Number(value);
  if (!Number.isFinite(number) || (minExclusive ? number <= 0 : number < 0) || number > max) return NaN;
  if (integer && !Number.isInteger(number)) return NaN;
  if (!integer) {
    const factor = 10 ** scale;
    if (Math.abs(number * factor - Math.round(number * factor)) > 1e-7) return NaN;
  }
  return number;
}

export const MAX_MONEY = 999999999999.99;
export const MAX_AREA_SQM = 99999999.99;
export const MAX_SMALLINT = 32767;
