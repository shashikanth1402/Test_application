import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import EditQuestionForm from "./EditQuestionForm";

export default async function EditQuestionPage({
  params,
}: {
  params: Promise<{ lang: string; questionId: string }>;
}) {
  const { lang, questionId } = await params;
  const question = await prisma.question.findUnique({
    where: { id: questionId },
    include: { options: { orderBy: { order: "asc" } } },
  });
  if (!question) notFound();
  return <EditQuestionForm lang={lang} question={question} />;
}
