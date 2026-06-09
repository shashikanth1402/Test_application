import { redirect } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasLocale, getDictionary, type Locale } from "@/dictionaries";
import { notFound } from "next/navigation";
import { cn, formatTime, getScoreBg } from "@/lib/utils";
import { BookOpen, Clock, TrendingUp, Target, ArrowRight } from "lucide-react";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const session = await getServerSession(authOptions);
  if (!session) redirect(`/api/auth/signin?callbackUrl=/${lang}/dashboard`);

  const dict = await getDictionary(lang as Locale);

  const attempts = await prisma.testAttempt.findMany({
    where: { userId: session.user.id, status: "completed" },
    include: {
      test: {
        include: { exam: true },
      },
    },
    orderBy: { completedAt: "desc" },
    take: 20,
  });

  const totalAttempts = attempts.length;
  const avgScore =
    totalAttempts > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + ((a.score ?? 0) / (a.totalMarks ?? 1)) * 100, 0) /
            totalAttempts
        )
      : 0;
  const bestScore =
    totalAttempts > 0
      ? Math.round(Math.max(...attempts.map((a) => ((a.score ?? 0) / (a.totalMarks ?? 1)) * 100)))
      : 0;
  const totalTime = attempts.reduce((sum, a) => sum + (a.timeTaken ?? 0), 0);

  const stats = [
    { icon: BookOpen, label: dict.dashboard.tests_attempted, value: totalAttempts, color: "text-blue-600 bg-blue-50" },
    { icon: TrendingUp, label: dict.dashboard.avg_score, value: `${avgScore}%`, color: "text-orange-600 bg-orange-50" },
    { icon: Target, label: dict.dashboard.best_score, value: `${bestScore}%`, color: "text-green-600 bg-green-50" },
    { icon: Clock, label: dict.dashboard.total_time, value: formatTime(totalTime), color: "text-purple-600 bg-purple-50" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b py-8 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className={cn("text-2xl font-bold text-gray-900", lang === "kn" ? "font-kannada" : "")}>
            {dict.dashboard.welcome}, {session.user.name?.split(" ")[0]} 👋
          </h1>
          <p className={cn("text-gray-500 mt-1 text-sm", lang === "kn" ? "font-kannada" : "")}>
            {lang === "en"
              ? "Track your progress and keep improving"
              : "ನಿಮ್ಮ ಪ್ರಗತಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ ಮತ್ತು ಸುಧಾರಿಸುತ್ತಾ ಹೋಗಿ"}
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-3", s.color)}>
                <s.icon className="w-5 h-5" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{s.value}</div>
              <div className={cn("text-xs text-gray-500 mt-1", lang === "kn" ? "font-kannada" : "")}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Recent tests */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h2 className={cn("font-semibold text-gray-900", lang === "kn" ? "font-kannada" : "")}>
              {dict.dashboard.recent_tests}
            </h2>
            <Link
              href={`/${lang}/exams`}
              className="flex items-center gap-1 text-sm text-orange-600 hover:text-orange-700"
            >
              {lang === "en" ? "Browse Exams" : "ಪರೀಕ್ಷೆಗಳು"}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {attempts.length === 0 ? (
            <div className="py-16 text-center">
              <BookOpen className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p className={cn("text-gray-500 mb-4", lang === "kn" ? "font-kannada" : "")}>
                {dict.dashboard.no_tests}
              </p>
              <Link
                href={`/${lang}/exams`}
                className="inline-block bg-orange-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors"
              >
                {dict.dashboard.start_now}
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {attempts.map((attempt) => {
                const pct = Math.round(((attempt.score ?? 0) / (attempt.totalMarks ?? 1)) * 100);
                return (
                  <div key={attempt.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className={cn("font-medium text-gray-900 truncate", lang === "kn" ? "font-kannada" : "")}>
                        {lang === "en" ? attempt.test.titleEn : attempt.test.titleKn}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span className={lang === "kn" ? "font-kannada" : ""}>
                          {lang === "en" ? attempt.test.exam.nameEn : attempt.test.exam.nameKn}
                        </span>
                        <span className="flex items-center gap-0.5">
                          <Clock className="w-3 h-3" />
                          {formatTime(attempt.timeTaken ?? 0)}
                        </span>
                        <span>
                          {attempt.completedAt
                            ? new Date(attempt.completedAt).toLocaleDateString()
                            : ""}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 ml-4">
                      <span className={cn("text-sm font-semibold px-3 py-1 rounded-full", getScoreBg(pct))}>
                        {attempt.score ?? 0}/{attempt.totalMarks} ({pct}%)
                      </span>
                      <Link
                        href={`/${lang}/test/${attempt.testId}/result?attemptId=${attempt.id}`}
                        className="text-xs text-orange-600 hover:text-orange-700 font-medium"
                      >
                        {lang === "en" ? "View" : "ನೋಡಿ"}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
