import type { Metadata, Viewport } from "next";
import "@fontsource-variable/public-sans";
import "@fontsource/ibm-plex-serif/400.css";
import "@fontsource/ibm-plex-serif/400-italic.css";
import "@fontsource/ibm-plex-serif/500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Clause: know your rights as a renter",
  description:
    "Upload your lease, describe the problem, and see your rights under current San Francisco or New York City law, with next steps.",
};

export const viewport: Viewport = { themeColor: "#eceeeb" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
