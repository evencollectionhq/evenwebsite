"use client";

import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/providers/WhatsAppIcon";

const WHATSAPP_URL = "https://wa.me/33612717197";

export function WhatsAppButton() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="even-whatsapp"
    >
      <WhatsAppIcon size={28} />
    </a>
  );
}
