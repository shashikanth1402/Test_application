import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import EditExamForm from "./EditExamForm";

export default async function EditExamPage({
  params,
}: {
  params: Promise<{ lang: string; examId: string }>;
}) {
  const { lang, examId } = await params;
  const exam = await prisma.exam.findUnique({ where: { id: examId } });
  if (!exam) notFound();
  return <EditExamForm lang={lang} exam={exam} />;
}
