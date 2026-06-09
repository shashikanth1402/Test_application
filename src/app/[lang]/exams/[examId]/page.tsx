import { notFound } from "next/navigation";
import Link from "next/link";
import { getDictionary, hasLocale, type Locale } from "@/dictionaries";
import { prisma } from "@/lib/prisma";
import { Clock, FileText, Lock, ArrowLeft, Zap, BookOpen, History } from "lucide-react";
import { cn } from "@/lib/utils";

const TEST_TYPE_ICONS: Record<string, typeof BookOpen> = {
  mock: BookOpen,
  pyq: History,
  sectional: FileText,
  speed: Zap,
};

export default async function ExamDetailPage({
  params,
}: {
  params: Promise<{ lang: string; examId: string }>;
}) {
  const { lang, examId } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang as Locale);

  const exam = await prisma.exam.findUnique({
    where: { slug: examId, isActive: true },
    include: {
      tests: {
        where: { isActive: true },
        orderBy: [{ testType: "asc" }, { createdAt: "desc" }],
      },
    },
  });

  if (!exam) notFound();

  const groupedTests = exam.tests.reduce(
    (acc, test) => {
      const type = test.testType;
      if (!acc[type]) acc[type] = [];
      acc[type].push(test);
      return acc;
    },
    {} as Record<string, typeof exam.tests>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Link
            href={`/${lang}/exams`}
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-orange-600 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            {dict.common.back}
          </Link>
          <h1 className={`text-3xl font-bold text-gray-900 ${lang === "kn" ? "font-kannada" : ""}`}>
            {lang === "en" ? exam.nameEn : exam.nameKn}
          </h1>
          {lang === "en" && (
            <p className="text-orange-600 font-medium font-kannada mt-1">{exam.nameKn}</p>
          )}
          {(exam.descriptionEn || exam.descriptionKn) && (
            <p className={`text-gray-600 mt-2 ${lang === "kn" ? "font-kannada" : ""}`}>
              {lang === "en" ? exam.descriptionEn : exam.descriptionKn}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {exam.tests.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            {lang === "en"
              ? "Tests coming soon for this exam!"
              : "ಈ ಪರೀಕ್ಷೆಗೆ ಟೆಸ್ಟ್‌ಗಳು ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿವೆ!"}
          </div>
        ) : (
          Object.entries(groupedTests).map(([type, tests]) => {
            const Icon = TEST_TYPE_ICONS[type] ?? FileText;
            const typeLabel = dict.test[type as keyof typeof dict.test] ?? type;

            return (
              <section key={type}>
                <div className="flex items-center gap-2 mb-4">
                  <Icon className="w-5 h-5 text-orange-600" />
                  <h2 className={`text-lg font-semibold text-gray-800 ${lang === "kn" ? "font-kannada" : ""}`}>
                    {String(typeLabel)}
                  </h2>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                    {tests.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {tests.map((test) => (
                    <div
                      key={test.id}
                      className="bg-white rounded-xl border border-gray-200 p-5 hover:border-orange-300 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className={`font-semibold text-gray-900 ${lang === "kn" ? "font-kannada" : ""}`}>
                              {lang === "en" ? test.titleEn : test.titleKn}
                            </h3>
                            {test.isPremium ? (
                              <span className="flex items-center gap-0.5 text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
                                <Lock className="w-3 h-3" />
                                {dict.common.premium}
                              </span>
                            ) : (
                              <span className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full">
                                {dict.common.free}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {test.duration} {dict.test.minutes}
                            </span>
                            <span className="flex items-center gap-1">
                              <FileText className="w-3.5 h-3.5" />
                              {test.totalMarks} {dict.test.marks}
                            </span>
                            {test.negativeMarking > 0 && (
                              <span className="text-red-500">
                                -{test.negativeMarking} {dict.test.negative}
                              </span>
                            )}
                          </div>
                        </div>
                        <Link
                          href={`/${lang}/test/${test.id}`}
                          className={cn(
                            "ml-4 px-5 py-2 rounded-lg text-sm font-medium transition-colors shrink-0",
                            test.isPremium
                              ? "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100"
                              : "bg-orange-600 text-white hover:bg-orange-700"
                          )}
                        >
                          {test.isPremium ? (
                            <span className="flex items-center gap-1">
                              <Lock className="w-3.5 h-3.5" />
                              {lang === "en" ? "Unlock" : "ಅನ್‌ಲಾಕ್"}
                            </span>
                          ) : (
                            dict.test.start
                          )}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
