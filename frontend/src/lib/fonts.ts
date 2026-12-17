import { Figtree, IBM_Plex_Sans_Arabic, Marcellus, Reem_Kufi } from "next/font/google";

// Latin: a carved serif for headings, a plain sans for everything else.
const marcellus = Marcellus({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-marcellus",
});

const figtree = Figtree({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-figtree",
});

// Arabic: Kufic is the script carved in stone, matching the heading's role;
// Plex Sans Arabic is a plain, legible sans with the same weights as Figtree.
// Not preloaded: only Arabic pages use them, and the browser fetches them on demand.
const reemKufi = Reem_Kufi({
  weight: "400",
  subsets: ["arabic"],
  display: "swap",
  preload: false,
  variable: "--font-reem-kufi",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  weight: ["400", "600", "700"],
  subsets: ["arabic"],
  display: "swap",
  preload: false,
  variable: "--font-plex-arabic",
});

/** CSS variable classes for <html>; globals.css picks the stack per language. */
export const fontVariables = [marcellus, figtree, reemKufi, plexArabic]
  .map((font) => font.variable)
  .join(" ");
