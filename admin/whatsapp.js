export function normalizeWhatsAppNumber(value, defaultCountryCode = "20") {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) {
    digits = defaultCountryCode + digits.slice(1);
  } else if (defaultCountryCode === "20" && /^(10|11|12|15)\d{8}$/.test(digits)) {
    digits = defaultCountryCode + digits;
  }
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

export function buildWhatsAppUrl(phone, message) {
  const number = normalizeWhatsAppNumber(phone);
  if (!number) return null;
  return "https://wa.me/" + number + "?text=" + encodeURIComponent(String(message ?? ""));
}
