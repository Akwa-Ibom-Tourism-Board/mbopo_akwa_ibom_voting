import { z } from "zod";

export const voterEmailSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(254),
});

export const digitsOnlyOnChange = (value: string): string => value.replace(/\D/g, "");
