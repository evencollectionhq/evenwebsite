import type { Metadata } from "next";
import MagazinePage from "@/components/pages/MagazinePage";

export const metadata: Metadata = {
  title: "Magazine",
  description: "Destinations, stays and the quieter details of private travel.",
};

export default function Page() {
  return <MagazinePage />;
}
