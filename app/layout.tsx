import type { Metadata, Viewport } from "next";
import "@fontsource-variable/public-sans";
import "@fontsource/ibm-plex-serif/400.css";
import "@fontsource/ibm-plex-serif/400-italic.css";
import "@fontsource/ibm-plex-serif/500.css";
import "./globals.css";

const description =
  "Tell us what's wrong with your rental. Clause checks your lease against San Francisco or New York City law and tells you what to do first.";

export const metadata: Metadata = {
  title: "Clause: know what your landlord owes you",
  description,
  openGraph: { title: "Clause", description, type: "website" },
};

export const viewport: Viewport = { themeColor: "#eceeeb" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
