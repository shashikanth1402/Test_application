import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboard({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  const [examCount, testCount, questionCount, attemptCount] = await Promise.all([
    prisma.exam.count(),
    prisma.test.count(),
    prisma.question.count(),
    prisma.testAttempt.count({ where: { status: "completed" } }),
  ]);

  const stats = [
    { label: "Total Exams", value: examCount, href: `/${lang}/admin/exams`, color: "bg-purple-50 text-purple-700 border-purple-200" },
    { label: "Total Tests", value: testCount, href: `/${lang}/admin/exams`, color: "bg-blue-50 text-blue-700 border-blue-200" },
    { label: "Total Questions", value: questionCount, href: `/${lang}/admin/exams`, color: "bg-green-50 text-green-700 border-green-200" },
    { label: "Completed Attempts", value: attemptCount, href: `/${lang}/admin/exams`, color: "bg-orange-50 text-orange-700 border-orange-200" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className={`rounded-xl border p-5 hover:shadow-sm transition-shadow ${stat.color}`}
          >
            <p className="text-3xl font-bold">{stat.value}</p>
            <p className="text-sm mt-1 font-medium">{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/${lang}/admin/exams`}
            className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors"
          >
            Manage Exams
          </Link>
          <Link
            href={`/${lang}/admin/exams/new`}
            className="bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            New Exam
          </Link>
        </div>
      </div>
    </div>
  );
}
