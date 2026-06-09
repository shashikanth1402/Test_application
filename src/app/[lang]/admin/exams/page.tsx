import Link from "next/link";
import { prisma } from "@/lib/prisma";
import DeleteButton from "@/components/admin/DeleteButton";

export default async function AdminExamsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  const exams = await prisma.exam.findMany({
    include: { _count: { select: { tests: true } } },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Exams</h1>
        <Link
          href={`/${lang}/admin/exams/new`}
          className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors"
        >
          + New Exam
        </Link>
      </div>

      {exams.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
          No exams yet.{" "}
          <Link href={`/${lang}/admin/exams/new`} className="text-orange-600 hover:underline">
            Create one
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Category</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Tests</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {exams.map((exam) => (
                <tr key={exam.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{exam.nameEn}</p>
                    <p className="text-gray-500 text-xs font-kannada">{exam.nameKn}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600 capitalize">{exam.category}</td>
                  <td className="px-4 py-3 text-gray-600">{exam._count.tests}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        exam.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {exam.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/${lang}/admin/exams/${exam.id}/tests`}
                        className="text-blue-600 hover:underline text-xs"
                      >
                        Tests
                      </Link>
                      <Link
                        href={`/${lang}/admin/exams/${exam.id}/edit`}
                        className="text-orange-600 hover:underline text-xs"
                      >
                        Edit
                      </Link>
                      <DeleteButton
                        url={`/api/admin/exams/${exam.id}`}
                        redirectTo={`/${lang}/admin/exams`}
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
