import type { Metadata } from "next";
import { ProvaCollage } from "@/components/prova/ProvaCollage";

export const metadata: Metadata = { title: "Prova C · Diario", robots: { index: false, follow: false } };

export default function Page() {
  return <ProvaCollage />;
}
