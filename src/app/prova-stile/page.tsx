import type { Metadata } from "next";
import { StyleTest } from "@/components/prova/StyleTest";

export const metadata: Metadata = {
  title: "Prova di stile",
  robots: { index: false, follow: false },
};

export default function ProvaStile() {
  return <StyleTest />;
}
