import { z } from "zod";

/**
 * Shared by the enquiry form and its server action.
 *
 * Deliberately short: every extra field costs leads. Name, phone and a message
 * are enough for the sales team to call back inside their 15-minute target.
 */
export const inquirySchema = z.object({
  propertyId: z.coerce.number().int().positive(),
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(100, "Name must be 100 characters or fewer."),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."),
  email: z.preprocess(
    (v) => (v === "" || v == null ? undefined : v),
    z.email("Enter a valid email address.").max(200).optional(),
  ),
  message: z
    .string()
    .trim()
    .max(1000, "Message must be 1000 characters or fewer.")
    .optional()
    .or(z.literal("")),
});

export type InquiryInput = z.infer<typeof inquirySchema>;
export type InquiryFieldErrors = Partial<Record<keyof InquiryInput, string[]>>;
