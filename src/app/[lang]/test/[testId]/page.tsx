import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasLocale, type Locale } from "@/dictionaries";
import TestEngine from "@/components/TestEngine";

export default async function TestPage({
  params,
}: {
  params: Promise<{ lang: string; testId: string }>;
}) {
  const { lang, testId } = await params;
  if (!hasLocale(lang)) notFound();

  const session = await getServerSession(authOptions);
  if (!session) {
    redirect(`/api/auth/signin?callbackUrl=/${lang}/test/${testId}`);
  }

  const test = await prisma.test.findUnique({
    where: { id: testId, isActive: true },
    include: {
      exam: true,
      questions: {
        orderBy: { order: "asc" },
        include: {
          options: { orderBy: { order: "asc" } },
        },
      },
    },
  });

  if (!test) notFound();

  // Create a new attempt
  const attempt = await prisma.testAttempt.create({
    data: {
      userId: session.user.id,
      testId: test.id,
      status: "in_progress",
    },
  });

  return (
    <TestEngine
      test={test}
      attempt={attempt}
      lang={lang as Locale}
    />
  );
}
