import type { Metadata } from "next";
import AboutPage from "@/components/pages/AboutPage";
import { getBrandContent } from "@/lib/brand";

export const metadata: Metadata = {
  title: "About",
  description: "A private travel and lifestyle company built on relationships and access.",
};

export const revalidate = 3600;

export default async function Page() {
  return <AboutPage brand={await getBrandContent()} />;
}
