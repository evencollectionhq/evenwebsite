import type { Metadata } from "next";
import ApplyPage from "@/components/pages/ApplyPage";

export const metadata: Metadata = {
  title: "Apply for Membership",
  description: "Begin a conversation about EVEN membership.",
};

export default function Page() {
  return <ApplyPage />;
}
