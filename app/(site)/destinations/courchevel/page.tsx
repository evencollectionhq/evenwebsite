import type { Metadata } from "next";
import CourchevelPage from "@/components/pages/CourchevelPage";
import { getCourchevelHighlights } from "@/lib/getCatalog";

export const metadata: Metadata = {
  title: "Courchevel",
  description:
    "Luxury chalets and hotels in Courchevel — twelve residences with a local concierge office.",
};

export const revalidate = 3600;

export default async function Page() {
  const { picks, total, source } = await getCourchevelHighlights(3);
  return <CourchevelPage properties={picks} totalCount={total} dataSource={source} />;
}
