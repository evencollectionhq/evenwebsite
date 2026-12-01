import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Contact",
  description: "Speak directly with the EVEN concierge team about travel, stays and experiences.",
};

const label = "font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)]";
const value = "text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-primary)]";
const valueLink = `${value} hover:text-[var(--color-action-accent)] transition-colors duration-300`;

const SOCIAL: { label: string; href: string; icon: ReactNode }[] = [
  {
    label: "Instagram",
    href: "https://instagram.com/evenluxury",
    icon: (
      <><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></>
    ),
  },
  {
    label: "TikTok",
    href: "https://tiktok.com/@evenluxury",
    icon: (
      <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>
    ),
  },
  {
    label: "Facebook",
    href: "https://facebook.com/evenluxury",
    icon: (
      <><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></>
    ),
  },
  {
    label: "YouTube",
    href: "https://youtube.com/@evenluxury",
    icon: (
      <><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" /><path d="m10 15 5-3-5-3z" /></>
    ),
  },
];

const MEMBER_ACCESS: { label: string; value: string; href: string; icon: ReactNode }[] = [
  {
    label: "WhatsApp",
    value: "+33 6 12 71 71 97",
    href: "https://wa.me/33612717197",
    icon: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />,
  },
  {
    label: "Private Email",
    value: "membership@evencollection.com",
    href: "mailto:membership@evencollection.com",
    icon: (
      <>
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </>
    ),
  },
];

function Icon({ size, children }: { size: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

export default function ContactPage() {
  return (
    <div className="bg-[var(--color-bg-surface)] pt-32 lg:pt-44 pb-16 lg:pb-[88px]">
      <header className="mx-auto max-w-[860px] px-6 lg:px-12 text-center">
        <p className={`${label} mb-7`}>EVEN Luxury Experiences</p>
        <h1 className="font-editorial font-normal leading-[1.1] tracking-[-0.015em] text-[26px] lg:text-[34px] text-[var(--color-text-primary)]">
          Contact Us
        </h1>
        <p className="text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-6 max-w-[520px] mx-auto">
          For travel, stays, experiences or anything you would like us to arrange, speak directly with our concierge
          team.
        </p>
      </header>

      <div className="mx-auto max-w-[1280px] px-6 lg:px-12 mt-16 lg:mt-20">
        <div className="border-t border-[var(--color-border)] pt-14 lg:pt-16 pb-14 lg:pb-16 grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14">
          <div>
            <p className={`${label} mb-4`}>General</p>
            <div className="flex flex-col gap-3">
              <a href="mailto:contact@evencollection.com" className={valueLink}>
                contact@evencollection.com
              </a>
              <a href="tel:+33612717197" className={valueLink}>
                +33 6 12 71 71 97
              </a>
            </div>
          </div>
          <div>
            <p className={`${label} mb-4`}>Office</p>
            <div className="flex flex-col gap-3">
              <p className={value}>Geneva, Switzerland</p>
              <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)]">
                Available worldwide
              </p>
            </div>
          </div>
          <div>
            <p className={`${label} mb-4`}>Follow</p>
            <div className="flex items-center gap-7">
              {SOCIAL.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors duration-300"
                >
                  <Icon size={19}>{s.icon}</Icon>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--color-border)]" />

        <section className="bg-[var(--color-bg-accent)] mt-16 lg:mt-20 px-8 lg:px-14 py-12 lg:py-16">
          <p className={`${label} mb-8 lg:mb-10`}>Member Access</p>
          <div className="flex flex-col gap-6 max-w-[560px]">
            {MEMBER_ACCESS.map((m) => (
              <div key={m.label} className="flex items-center gap-5">
                <span
                  className="w-9 h-9 shrink-0 inline-flex items-center justify-center bg-[var(--color-border)] text-[var(--color-text-primary)]"
                  aria-hidden
                >
                  <Icon size={16}>{m.icon}</Icon>
                </span>
                <div className="min-w-0">
                  <p className={`${label} mb-1`}>{m.label}</p>
                  <a href={m.href} className={`${valueLink} break-words`}>
                    {m.value}
                  </a>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-[var(--color-border-strong)] mt-10 lg:mt-14 pt-8">
            <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)]">
              Members receive direct access to their dedicated EVEN contact.
            </p>
            <Link
              href="/membership"
              className="inline-flex items-center font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-primary)] hover:text-[var(--color-action-accent)] mt-6"
            >
              Explore Membership
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
