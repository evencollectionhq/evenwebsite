import type { Metadata } from "next";
import Script from "next/script";
import FaqsPage from "@/components/pages/FaqsPage";
import { faqJsonLd } from "@/lib/faqs";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers to the questions we are asked most often.",
};

export default function Page() {
  const jsonLd = faqJsonLd();
  return (
    <>
      <Script
        id="faq-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FaqsPage />
    </>
  );
}
