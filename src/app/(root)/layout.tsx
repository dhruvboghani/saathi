import type { Metadata } from "next";
import "../globals.css";
import { getFontVariables } from "@/lib/fonts";
import { SpeculationRules } from "@/components/SpeculationRules";
import { CustomCursor } from "@/components/CustomCursor";

export const metadata: Metadata = {
  title: "Sathi — Daily Gold & Fuel Rates, Govt Schemes & Document Drafter",
  description:
    "Check today's gold, silver, petrol, diesel and CNG rates by city, find government schemes you likely qualify for, and draft RTI, rent agreements and affidavits.",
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
