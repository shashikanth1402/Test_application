import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DeleteButton from "@/components/admin/DeleteButton";
import PublishToggle from "@/components/admin/PublishToggle";

export default async function AdminExamTestsPage({
  params,
}: {
  params: Promise<{ lang: string; examId: string }>;
}) {
  const { lang, examId } = await params;

  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: {
      tests: {
        include: { _count: { select: { questions: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!exam) notFound();

  return (
    <div>
      <div className="flex items-center gap-3 mb-1">
        <Link href={`/${lang}/admin/exams`} className="text-gray-500 hover:text-gray-700 text-sm">
          ← Exams
        </Link>
      </div>
      <div className="flex items-center justify-between mb-6 mt-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{exam.nameEn}</h1>
          <p className="text-sm text-gray-500 mt-0.5">Tests</p>
        </div>
        <Link
          href={`/${lang}/admin/exams/${examId}/tests/new`}
          className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors"
        >
          + New Test
        </Link>
      </div>

      {exam.tests.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
          No tests yet.{" "}
          <Link
            href={`/${lang}/admin/exams/${examId}/tests/new`}
            className="text-orange-600 hover:underline"
          >
            Create one
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Title</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Duration</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Questions</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Published</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {exam.tests.map((test) => (
                <tr key={test.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{test.titleEn}</p>
                    {test.isPremium && (
                      <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">Premium</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600 capitalize">{test.testType}</td>
                  <td className="px-4 py-3 text-gray-600">{test.duration} min</td>
                  <td className="px-4 py-3 text-gray-600">{test._count.questions}</td>
                  <td className="px-4 py-3">
                    <PublishToggle testId={test.id} isActive={test.isActive} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/${lang}/admin/tests/${test.id}/questions`}
                        className="text-blue-600 hover:underline text-xs"
                      >
                        Questions
                      </Link>
                      <Link
                        href={`/${lang}/admin/tests/${test.id}/edit`}
                        className="text-orange-600 hover:underline text-xs"
                      >
                        Edit
                      </Link>
                      <DeleteButton
                        url={`/api/admin/tests/${test.id}`}
                        redirectTo={`/${lang}/admin/exams/${examId}/tests`}
                        label="Delete"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
