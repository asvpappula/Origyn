import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Instrument_Serif } from "next/font/google";

/** Editorial display face for hero moments. Used sparingly. */
export const fontSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

/**
 * All font CSS variables, applied once on <html>.
 * GeistSans → --font-geist-sans, GeistMono → --font-geist-mono.
 */
export const fontVariables = [
  GeistSans.variable,
  GeistMono.variable,
  fontSerif.variable,
].join(" ");
