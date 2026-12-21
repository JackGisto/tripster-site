import { Caveat } from "next/font/google";

/** Scrittura a mano per gli appunti del diario. */
export const hand = Caveat({
  subsets: ["latin"],
  variable: "--font-hand",
  display: "swap",
  weight: ["500", "700"],
});
