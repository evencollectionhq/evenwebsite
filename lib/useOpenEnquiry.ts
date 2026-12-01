"use client";

import { useCallback } from "react";

declare global {
  interface Window {
    __evenQuickEnquiry?: { open: () => void; close: () => void };
  }
}

/** Opens the same Quick Enquiry popup as the navbar (exposed by the DS QuickEnquiryProvider). */
export function useOpenEnquiry() {
  return useCallback(() => {
    if (window.__evenQuickEnquiry) {
      window.__evenQuickEnquiry.open();
      return;
    }
    // DS bundle still loading: use the navbar trigger once it exists.
    const btn = document.querySelector<HTMLButtonElement>('nav button[aria-label="Quick Enquiry"], [data-enquiry-trigger]');
    if (btn) btn.click();
    else window.dispatchEvent(new CustomEvent("even:open-enquiry"));
  }, []);
}
