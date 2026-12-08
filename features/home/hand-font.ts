import { Caveat } from "next/font/google";

/**
 * Handwriting for short, large accents only (never body text), exposed to Tailwind
 * as `font-hand` through the --font-hand-src variable.
 */
export const handFont = Caveat({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-hand-src",
});
