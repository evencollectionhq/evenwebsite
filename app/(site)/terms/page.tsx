import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "EVEN terms and conditions.",
};

const SECTIONS = [
  {
    title: "Introduction",
    body: "These terms govern the use of EVEN services. By engaging us you agree to them.",
  },
  {
    title: "Services",
    body: "EVEN arranges private stays, experiences, transfers and concierge services as an intermediary and advisor.",
  },
  {
    title: "Reservations",
    body: "Bookings are confirmed subject to availability and the terms of the underlying supplier.",
  },
  {
    title: "Pricing & Payment",
    body: "Prices are quoted in the currency indicated. Payment schedules are confirmed before booking.",
  },
  {
    title: "Cancellation",
    body: "Cancellation terms vary by property and service. We will confirm them before you commit.",
  },
  {
    title: "Third-Party Providers",
    body: "Hotels, aviation and local operators remain responsible for the delivery of their services.",
  },
  {
    title: "Conduct",
    body: "Clients agree to treat residences, staff and partners with respect consistent with private hospitality.",
  },
  {
    title: "Liability",
    body: "EVEN's liability is limited to the fees paid for our services, except where prohibited by law.",
  },
  {
    title: "Governing Law",
    body: "These terms are governed by the laws of Switzerland. Disputes are subject to the courts of Geneva.",
  },
];

export default function TermsPage() {
  return (
    <div className="bg-[var(--color-bg-surface)]">
      <div className="mx-auto max-w-[720px] px-6 lg:px-12 pt-28 lg:pt-36 pb-20">
        <h1 className="font-editorial text-[34px] lg:text-[44px] text-[var(--color-text-primary)]">
          Terms & Conditions
        </h1>
        <p className="text-[12px] uppercase tracking-[0.2em] text-[var(--color-text-muted)] mt-4">
          January 2026
        </p>
        <div className="mt-12">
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
        </div>
        <Link href="/contact" className="luxury-btn-primary inline-flex mt-8">
          Contact Us
        </Link>
      </div>
    </div>
  );
}
