import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import EditTestForm from "./EditTestForm";

export default async function EditTestPage({
  params,
}: {
  params: Promise<{ lang: string; testId: string }>;
}) {
  const { lang, testId } = await params;
  const test = await prisma.test.findUnique({ where: { id: testId } });
  if (!test) notFound();
  return <EditTestForm lang={lang} test={test} />;
}
