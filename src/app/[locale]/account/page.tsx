import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import { getSessionUser } from "@/lib/auth";
import { AccountClient } from "@/components/AccountClient";

export const metadata: Metadata = {
  title: "Account | Sathi",
  robots: { index: false, follow: false },
};

export default async function AccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const sp = await searchParams;
  const nextUrl = typeof sp.next === "string" ? sp.next : undefined;
  const user = await getSessionUser();

  return (
    <main id="main-content" className="in py-12">
      <h1 className="text-4xl sm:text-5xl mb-6">Your Sathi Account</h1>
      <AccountClient user={user} nextUrl={nextUrl} />
    </main>
  );
}
