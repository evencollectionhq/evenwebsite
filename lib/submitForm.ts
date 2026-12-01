import type { WebsiteFormPayload } from "@/lib/email-routing";

export async function submitWebsiteForm(payload: WebsiteFormPayload) {
  const response = await fetch("/api/forms", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      pageUrl: payload.pageUrl || window.location.href,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) {
    throw new Error(data.error || "Failed to send your enquiry");
  }

  return data;
}
