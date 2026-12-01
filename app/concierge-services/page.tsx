import type { Metadata } from "next";
import ConciergePage from "@/components/pages/ConciergePage";

export const metadata: Metadata = {
  title: "Concierge Services",
  description:
    "Private travel and lifestyle management, from stays and reservations to experiences and transfers.",
};

export default function Page() {
  return <ConciergePage />;
}
