import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "EVEN privacy policy.",
};

const SECTIONS = [
  {
    title: "Our Commitment",
    body: "EVEN treats personal information with the discretion expected of a private travel office. We collect only what we need to deliver our services.",
  },
  {
    title: "Information We Collect",
    body: "Contact details, travel preferences, membership information, and correspondence you share with us in the course of an enquiry or booking.",
  },
  {
    title: "How We Use Information",
    body: "To arrange stays, experiences and transfers; to manage membership; and to communicate with you about requests you have made.",
  },
  {
    title: "Sharing",
    body: "We share information with trusted partners only when required to fulfil a booking (hotels, aviation, local operators), under confidentiality obligations.",
  },
  {
    title: "Retention",
    body: "We retain information for as long as needed to provide services and meet legal obligations, then delete or anonymise it.",
  },
  {
    title: "Your Rights",
    body: "You may request access, correction or deletion of your personal data by contacting us.",
  },
  {
    title: "Security",
    body: "We apply appropriate technical and organisational measures to protect information against unauthorised access.",
  },
];

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy" date="January 2026">
      {SECTIONS.map((s) => (
        <section key={s.title} className="mb-10">
          <h2 className="font-editorial text-[22px] text-[var(--color-text-primary)] mb-3">
            {s.title}
          </h2>
          <p className="text-[15px] lg:text-[16px] leading-[1.75] text-[var(--color-text-muted)]">
            {s.body}
          </p>
        </section>
      ))}
    </LegalLayout>
  );
}

function LegalLayout({
  title,
  date,
  children,
}: {
  title: string;
  date: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[var(--color-bg-surface)]">
      <div className="mx-auto max-w-[720px] px-6 lg:px-12 pt-28 lg:pt-36 pb-20">
        <h1 className="font-editorial text-[34px] lg:text-[44px] text-[var(--color-text-primary)]">
          {title}
        </h1>
        <p className="text-[12px] uppercase tracking-[0.2em] text-[var(--color-text-muted)] mt-4">
          {date}
        </p>
        <div className="mt-12">{children}</div>
        <Link href="/contact" className="luxury-btn-primary inline-flex mt-8">
          Contact Us
        </Link>
      </div>
    </div>
  );
}
