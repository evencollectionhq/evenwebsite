import { NextResponse } from "next/server";
import { createMailTransport, sendMail } from "@/lib/mail";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production" }, { status: 404 });
  }

  try {
    const transporter = createMailTransport();
    await transporter.verify();

    const info = await sendMail({
      subject: `EVEN SMTP test — ${new Date().toISOString()}`,
      text:
        "This is a test email from the EVEN website project to confirm SMTP is working.",
    });

    return NextResponse.json({
      ok: true,
      messageId: info.messageId,
      to: process.env.SMTP_TO || process.env.SMTP_USER,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "SMTP test failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
