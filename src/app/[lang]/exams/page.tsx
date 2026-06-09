import { notFound } from "next/navigation";
import Link from "next/link";
import { getDictionary, hasLocale, type Locale } from "@/dictionaries";
import { prisma } from "@/lib/prisma";
import { FileText, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES = ["all", "psc", "police", "revenue", "panchayat", "other"];

const CATEGORY_COLORS: Record<string, string> = {
  psc: "bg-purple-100 text-purple-700",
  police: "bg-blue-100 text-blue-700",
  revenue: "bg-green-100 text-green-700",
  panchayat: "bg-yellow-100 text-yellow-700",
  other: "bg-gray-100 text-gray-700",
};

export default async function ExamsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { lang } = await params;
  const { category } = await searchParams;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang as Locale);

  const where =
    category && category !== "all"
      ? { isActive: true, category }
      : { isActive: true };

  const exams = await prisma.exam.findMany({
    where,
    include: {
      _count: { select: { tests: true } },
      tests: { where: { isActive: true }, select: { isPremium: true }, take: 100 },
    },
    orderBy: { createdAt: "asc" },
  });

  const activeCategory = category ?? "all";

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className={`text-3xl font-bold text-gray-900 mb-2 ${lang === "kn" ? "font-kannada" : ""}`}>
            {dict.exams.title}
          </h1>
          <p className={`text-gray-600 ${lang === "kn" ? "font-kannada" : ""}`}>
            {dict.exams.subtitle}
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => {
            const label = dict.exams[cat as keyof typeof dict.exams] ?? cat;
            return (
              <Link
                key={cat}
                href={`/${lang}/exams${cat === "all" ? "" : `?category=${cat}`}`}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-colors border",
                  activeCategory === cat
                    ? "bg-orange-600 text-white border-orange-600"
                    : "bg-white text-gray-600 border-gray-200 hover:border-orange-300 hover:text-orange-600"
                )}
              >
                {String(label)}
              </Link>
            );
          })}
        </div>

        {/* Exams grid */}
        {exams.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            {lang === "en"
              ? "No exams found. Check back soon!"
              : "ಪರೀಕ್ಷೆಗಳು ಇಲ್ಲ. ಶೀಘ್ರದಲ್ಲೇ ಮರಳಿ ಬನ್ನಿ!"}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {exams.map((exam) => {
              const freeCount = exam.tests.filter((t) => !t.isPremium).length;
              const premiumCount = exam.tests.filter((t) => t.isPremium).length;

              return (
                <div
                  key={exam.id}
                  className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h2 className={`text-xl font-bold text-gray-900 ${lang === "kn" ? "font-kannada" : ""}`}>
                        {lang === "en" ? exam.nameEn : exam.nameKn}
                      </h2>
                      {lang === "en" && (
                        <p className="text-sm text-orange-600 font-medium font-kannada">{exam.nameKn}</p>
                      )}
                    </div>
                    <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full", CATEGORY_COLORS[exam.category] ?? CATEGORY_COLORS.other)}>
                      {String(dict.exams[exam.category as keyof typeof dict.exams] ?? exam.category)}
                    </span>
                  </div>

                  {(exam.descriptionEn || exam.descriptionKn) && (
                    <p className={`text-sm text-gray-600 mb-4 leading-relaxed ${lang === "kn" ? "font-kannada" : ""}`}>
                      {lang === "en" ? exam.descriptionEn : exam.descriptionKn}
                    </p>
                  )}

                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                    <span className="flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" />
                      {exam._count.tests} {dict.exams.tests_count}
                    </span>
                    {freeCount > 0 && (
                      <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
                        {freeCount} {dict.exams.free}
                      </span>
                    )}
                    {premiumCount > 0 && (
                      <span className="flex items-center gap-0.5 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
                        <Lock className="w-3 h-3" /> {premiumCount} {dict.exams.premium}
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/${lang}/exams/${exam.slug}`}
                    className="block w-full text-center bg-orange-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-orange-700 transition-colors"
                  >
                    {dict.exams.view_tests}
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
