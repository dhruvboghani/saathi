import type { Metadata, Viewport } from "next";
import "../globals.css";
import { getFontVariables } from "@/lib/fonts";
import { SpeculationRules } from "@/components/SpeculationRules";
import { CustomCursor } from "@/components/CustomCursor";

export const viewport: Viewport = {
  themeColor: "#1F2226",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Sathi – Your daily India desk",
  description:
    "Gold and fuel rates by state, the schemes you likely qualify for, and paperwork that writes itself. Free, in English, Gujarati and Hindi.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={getFontVariables("en")}>
      <body className="min-h-screen flex flex-col antialiased">
        {children}
        <CustomCursor />
        <SpeculationRules />
      </body>
    </html>
  );
}
