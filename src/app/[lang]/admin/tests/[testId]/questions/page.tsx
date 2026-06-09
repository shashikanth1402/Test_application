import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DeleteButton from "@/components/admin/DeleteButton";

export default async function AdminQuestionsPage({
  params,
}: {
  params: Promise<{ lang: string; testId: string }>;
}) {
  const { lang, testId } = await params;

  const test = await prisma.test.findUnique({
    where: { id: testId },
    include: {
      questions: {
        include: { options: { orderBy: { order: "asc" } } },
        orderBy: { order: "asc" },
      },
      exam: true,
    },
  });
  if (!test) notFound();

  return (
    <div>
      <div className="flex items-center gap-2 mb-1 text-sm text-gray-500">
        <Link href={`/${lang}/admin/exams`} className="hover:text-gray-700">Exams</Link>
        <span>›</span>
        <Link href={`/${lang}/admin/exams/${test.examId}/tests`} className="hover:text-gray-700">
          {test.exam.nameEn}
        </Link>
        <span>›</span>
        <span className="text-gray-700">{test.titleEn}</span>
      </div>

      <div className="flex items-center justify-between mb-6 mt-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Questions</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {test.questions.length} question{test.questions.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/${lang}/admin/tests/${testId}/edit`}
            className="bg-white text-gray-700 border border-gray-300 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Edit Test
          </Link>
          <Link
            href={`/${lang}/admin/tests/${testId}/questions/new`}
            className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors"
          >
            + Add Question
          </Link>
        </div>
      </div>

      {test.questions.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
          No questions yet.{" "}
          <Link
            href={`/${lang}/admin/tests/${testId}/questions/new`}
            className="text-orange-600 hover:underline"
          >
            Add the first question
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {test.questions.map((q, i) => {
            const correctOption = q.options.find((o) => o.isCorrect);
            return (
              <div key={q.id} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-500 mb-1">Q{i + 1}</p>
                    <p className="text-gray-900 text-sm leading-relaxed">{q.textEn}</p>
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {q.options.map((opt) => (
                        <div
                          key={opt.id}
                          className={`text-xs px-2.5 py-1.5 rounded-lg border ${
                            opt.isCorrect
                              ? "bg-green-50 border-green-200 text-green-800 font-medium"
                              : "bg-gray-50 border-gray-200 text-gray-600"
                          }`}
                        >
                          {opt.isCorrect && "✓ "}{opt.textEn}
                        </div>
                      ))}
                    </div>
                    {q.explanationEn && (
                      <p className="mt-2 text-xs text-blue-700 bg-blue-50 border border-blue-100 rounded-lg px-2.5 py-1.5">
                        <span className="font-medium">Explanation:</span> {q.explanationEn}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-gray-400">{q.marks}m</span>
                    {q.subject && (
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        {q.subject}
                      </span>
                    )}
                    <Link
                      href={`/${lang}/admin/questions/${q.id}/edit`}
                      className="text-orange-600 hover:underline text-xs"
                    >
                      Edit
                    </Link>
                    <DeleteButton
                      url={`/api/admin/questions/${q.id}`}
                      redirectTo={`/${lang}/admin/tests/${testId}/questions`}
                      label="Delete"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {test.questions.length > 0 && (
        <div className="mt-4">
          <Link
            href={`/${lang}/admin/tests/${testId}/questions/new`}
            className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors inline-block"
          >
            + Add Another Question
          </Link>
        </div>
      )}
    </div>
  );
}
