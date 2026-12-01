"use client";

import { useState } from "react";
import Link from "next/link";
import { FAQS } from "@/lib/faqs";

export default function FaqsPage() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="bg-[var(--color-bg-surface)]">
      <div className="mx-auto max-w-[820px] px-6 lg:px-12 pt-28 lg:pt-36 pb-20">
        <h1 className="font-editorial text-[34px] lg:text-[48px] text-[var(--color-text-primary)]">
          FAQ
        </h1>
        <p className="text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-6">
          Answers to the questions we are asked most often.
        </p>

        <div className="mt-14 space-y-12">
          {FAQS.map((group) => (
            <div key={group.title}>
              <h2 className="font-editorial text-[22px] lg:text-[26px] text-[var(--color-text-primary)] mb-4">
                {group.title}
              </h2>
              <div className="border-t border-[var(--color-border)]">
                {group.items.map((item) => {
                  const id = `${group.title}-${item.q}`;
                  const isOpen = open === id;
                  return (
                    <div key={item.q} className="border-b border-[var(--color-border)]">
                      <button
                        type="button"
                        onClick={() => setOpen(isOpen ? null : id)}
                        className="w-full flex items-start justify-between gap-6 py-5 text-left"
                      >
                        <span className="text-[15px] lg:text-[16px] text-[var(--color-text-primary)] leading-[1.5]">
                          {item.q}
                        </span>
                        <span className="text-[var(--color-text-muted)] shrink-0 mt-1">
                          {isOpen ? "−" : "+"}
                        </span>
                      </button>
                      {isOpen && (
                        <p className="pb-5 text-[15px] leading-[1.7] text-[var(--color-text-muted)] pr-8">
                          {item.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-[15px] text-[var(--color-text-muted)] mb-6">
            Still have a question?
          </p>
          <Link href="/contact" className="luxury-btn-primary inline-flex">
            Speak with EVEN
          </Link>
        </div>
      </div>
    </div>
  );
}
