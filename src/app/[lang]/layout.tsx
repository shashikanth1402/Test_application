import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasLocale } from "@/dictionaries";
import SessionProvider from "@/components/SessionProvider";
import Navbar from "@/components/Navbar";

export function generateStaticParams() {
  return [{ lang: "en" }, { lang: "kn" }];
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  if (!hasLocale(lang)) notFound();

  const session = await getServerSession(authOptions);

  return (
    <SessionProvider session={session}>
      <Navbar lang={lang} session={session} />
      <main className="flex-1">{children}</main>
    </SessionProvider>
  );
}
