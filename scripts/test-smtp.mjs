import fs from "node:fs";
import path from "node:path";
import nodemailer from "nodemailer";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvLocal();

const host = process.env.SMTP_HOST;
const port = Number(process.env.SMTP_PORT || "587");
const user = process.env.SMTP_USER;
const pass = process.env.SMTP_PASS;
const from = process.env.SMTP_FROM || user;
const to = process.env.SMTP_TO || user;

if (!host || !user || !pass) {
  console.error("Missing SMTP_HOST, SMTP_USER, or SMTP_PASS in .env.local");
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  host,
  port,
  secure: port === 465,
  auth: { user, pass },
});

const subject = `EVEN SMTP test — ${new Date().toISOString()}`;
const text =
  "This is a test email from the EVEN website project to confirm SMTP is working.";

try {
  await transporter.verify();
  console.log("SMTP connection verified.");

  const info = await transporter.sendMail({
    from,
    to,
    subject,
    text,
  });

  console.log("Test email sent.");
  console.log("Message ID:", info.messageId);
  console.log("To:", to);
} catch (error) {
  console.error("SMTP test failed:");
  console.error(error);
  process.exit(1);
}
