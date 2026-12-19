import { z } from "zod";

export const voterEmailSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(254),
});

export const digitsOnlyOnChange = (value: string): string => value.replace(/\D/g, "");

/** A Nigerian mobile number as +234XXXXXXXXXX, or null. Same rule as the server. */
export function normalizeNgPhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("234")) digits = digits.slice(3);
  else if (digits.startsWith("0")) digits = digits.slice(1);
  return /^[789]\d{9}$/.test(digits) ? `+234${digits}` : null;
}

/** +2348031234567 -> "+234 803 123 4567" */
export const formatNgPhone = (phone: string): string =>
  phone.replace(/^(\+234)(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3 $4");
