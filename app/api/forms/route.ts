import { NextResponse } from "next/server";
import { sendWebsiteFormSubmission } from "@/lib/mail";
import type { WebsiteFormPayload, WebsiteFormType } from "@/lib/email-routing";

const FORM_TYPES = new Set<WebsiteFormType>([
  "quick-enquiry",
  "contact",
  "property-enquiry",
  "membership-application",
  "website-form",
]);

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<WebsiteFormPayload>;
    const email = String(body.email || "").trim();
    const formType = (body.formType || "website-form") as WebsiteFormType;

    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
    }

    if (!FORM_TYPES.has(formType)) {
      return NextResponse.json({ error: "Invalid form type." }, { status: 400 });
    }

    const info = await sendWebsiteFormSubmission({
      formType,
      email,
      firstName: body.firstName?.trim(),
      lastName: body.lastName?.trim(),
      phone: body.phone?.trim(),
      message: body.message?.trim(),
      pageUrl: body.pageUrl?.trim(),
      fields: body.fields,
    });

    return NextResponse.json({ ok: true, messageId: info.messageId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to send form";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
