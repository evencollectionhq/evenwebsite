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

const EVEN_EMAILS = {
  contact: "contact@evencollection.com",
  concierge: "concierge@evencollection.com",
  reservations: "reservations@evencollection.com",
  corporate: "even@evencollection.com",
  forms: "forms@evencollection.com",
  marketing: "collection@evencollection.com",
};

const host = process.env.SMTP_HOST;
const port = Number(process.env.SMTP_PORT || "587");
const user = process.env.SMTP_USER;
const pass = process.env.SMTP_PASS;
const from = process.env.SMTP_FROM || EVEN_EMAILS.forms;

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

const stamp = new Date().toISOString();

async function send(label, options) {
  const info = await transporter.sendMail(options);
  console.log(`OK  ${label}`);
  console.log(`    From: ${options.from}`);
  console.log(`    To:   ${options.to}`);
  if (options.replyTo) console.log(`    Reply-To: ${options.replyTo}`);
  console.log(`    ID:   ${info.messageId}`);
  console.log("");
}

try {
  console.log("Verifying SMTP login...");
  await transporter.verify();
  console.log("SMTP connection verified.\n");

  await send("Website form flow (forms@ -> concierge@, Reply-To client)", {
    from,
    to: EVEN_EMAILS.concierge,
    replyTo: "test-client@example.com",
    subject: `EVEN test — website form flow (${stamp})`,
    text: [
      "This simulates a website form submission.",
      "",
      "From: forms@evencollection.com",
      "To: concierge@evencollection.com",
      "Reply-To: test-client@example.com",
      "",
      "If you click Reply in concierge@, it should address test-client@example.com.",
    ].join("\n"),
  });

  for (const [name, address] of Object.entries(EVEN_EMAILS)) {
    if (address === EVEN_EMAILS.concierge) continue;
    await send(`Inbox delivery check -> ${name}`, {
      from,
      to: address,
      subject: `EVEN test — delivery to ${name} (${stamp})`,
      text: `Test message to confirm ${address} can receive mail. Sent at ${stamp}.`,
    });
  }

  console.log("All test emails sent successfully.");
  console.log("Check each inbox (and spam) for the messages above.");
} catch (error) {
  console.error("Email test failed:");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
