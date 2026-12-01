/** EVEN email addresses and what each inbox is used for. */
export const EVEN_EMAILS = {
  /** Public-facing contact, website/footer, general enquiries (mailto links). */
  contact: "contact@evencollection.com",
  /** Main client inbox — new enquiries, concierge, trip planning, client communication. */
  concierge: "concierge@evencollection.com",
  /** Booking operations — restaurants, transfers, activities, hotels, confirmations, payments, changes. */
  reservations: "reservations@evencollection.com",
  /** Company/business — partnerships, suppliers, accounting, legal, banking, software. */
  corporate: "even@evencollection.com",
  /** Technical send-only alias on concierge@ — all website form submissions. */
  forms: "forms@evencollection.com",
  /** Email marketing, newsletters, editorial. */
  marketing: "collection@evencollection.com",
} as const;

/** All website forms: send from forms@, deliver to concierge@, reply goes to the client. */
export const WEBSITE_FORM_MAIL = {
  from: EVEN_EMAILS.forms,
  to: EVEN_EMAILS.concierge,
} as const;

export type WebsiteFormType =
  | "quick-enquiry"
  | "contact"
  | "property-enquiry"
  | "membership-application"
  | "website-form";

export type WebsiteFormPayload = {
  formType: WebsiteFormType;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  message?: string;
  pageUrl?: string;
  fields?: Record<string, string | number | boolean | null | undefined>;
};
