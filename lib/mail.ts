import nodemailer from "nodemailer";
import {
  EVEN_EMAILS,
  WEBSITE_FORM_MAIL,
  type WebsiteFormPayload,
} from "@/lib/email-routing";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

export function createMailTransport() {
  const host = requireEnv("SMTP_HOST");
  const port = Number(process.env.SMTP_PORT || "587");
  const user = requireEnv("SMTP_USER");
  const pass = requireEnv("SMTP_PASS");

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendMail({
  subject,
  text,
  html,
  to,
  from,
  replyTo,
}: {
  subject: string;
  text: string;
  html?: string;
  to?: string;
  from?: string;
  replyTo?: string;
}) {
  const transporter = createMailTransport();
  const fromAddress = from || process.env.SMTP_FROM || requireEnv("SMTP_USER");
  const toAddress = to || process.env.SMTP_TO || requireEnv("SMTP_USER");

  return transporter.sendMail({
    from: fromAddress,
    to: toAddress,
    replyTo,
    subject,
    text,
    html,
  });
}

function formTypeLabel(formType: WebsiteFormPayload["formType"]): string {
  switch (formType) {
    case "quick-enquiry":
      return "Quick enquiry";
    case "contact":
      return "Contact form";
    case "property-enquiry":
      return "Property enquiry";
    case "membership-application":
      return "Membership application";
    default:
      return "Website form";
  }
}

function formatWebsiteFormBody(payload: WebsiteFormPayload): string {
  const lines = [
    `Form: ${formTypeLabel(payload.formType)}`,
    `Page: ${payload.pageUrl || "—"}`,
    "",
    `Name: ${[payload.firstName, payload.lastName].filter(Boolean).join(" ") || "—"}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone || "—"}`,
    "",
    payload.message ? `Message:\n${payload.message}` : null,
  ];

  if (payload.fields && Object.keys(payload.fields).length > 0) {
    lines.push("", "Additional details:");
    for (const [key, value] of Object.entries(payload.fields)) {
      if (value === undefined || value === null || value === "") continue;
      lines.push(`${key}: ${value}`);
    }
  }

  return lines.filter(Boolean).join("\n");
}

/** Website forms: From forms@ → To concierge@, Reply-To = client email. */
export async function sendWebsiteFormSubmission(payload: WebsiteFormPayload) {
  const replyTo = payload.email.trim();
  if (!replyTo) throw new Error("Client email is required");

  const from =
    process.env.SMTP_FROM || WEBSITE_FORM_MAIL.from || EVEN_EMAILS.forms;
  const to = process.env.SMTP_TO || WEBSITE_FORM_MAIL.to || EVEN_EMAILS.concierge;
  const subject = `EVEN — ${formTypeLabel(payload.formType)} from ${replyTo}`;
  const text = formatWebsiteFormBody(payload);

  return sendMail({
    from,
    to,
    replyTo,
    subject,
    text,
  });
}
