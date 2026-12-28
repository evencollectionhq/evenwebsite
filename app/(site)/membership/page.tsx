import type { Metadata } from "next";
import MembershipPage from "@/components/pages/MembershipPage";

export const metadata: Metadata = {
  title: "Membership",
  description: "A lasting relationship built around how you travel and live.",
};

export default function Page() {
  return <MembershipPage />;
}
