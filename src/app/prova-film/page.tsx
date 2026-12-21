import type { Metadata } from "next";
import { ProvaFilm } from "@/components/prova/ProvaFilm";

export const metadata: Metadata = { title: "Prova A · Film", robots: { index: false, follow: false } };

export default function Page() {
  return <ProvaFilm />;
}
