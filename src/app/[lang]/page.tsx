import Link from "next/link";
import { getDictionary, hasLocale, type Locale } from "@/dictionaries";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  BookOpen,
  Video,
  BarChart3,
  Globe,
  Trophy,
  Users,
  FileText,
  Zap,
} from "lucide-react";

const KARNATAKA_EXAMS = [
  { slug: "kas", nameEn: "KAS", nameKn: "ಕೆಎಎಸ್", desc: "Karnataka Administrative Service", category: "psc" },
  { slug: "psi", nameEn: "PSI", nameKn: "ಪಿಎಸ್‌ಐ", desc: "Police Sub Inspector", category: "police" },
  { slug: "police-constable", nameEn: "Police Constable", nameKn: "ಪೊಲೀಸ್ ಕಾನ್‌ಸ್ಟೇಬಲ್", desc: "KSP Constable", category: "police" },
  { slug: "fda", nameEn: "FDA", nameKn: "ಎಫ್‌ಡಿಎ", desc: "First Division Assistant", category: "psc" },
  { slug: "sda", nameEn: "SDA", nameKn: "ಎಸ್‌ಡಿಎ", desc: "Second Division Assistant", category: "psc" },
  { slug: "pdo", nameEn: "PDO", nameKn: "ಪಿಡಿಒ", desc: "Panchayat Development Officer", category: "panchayat" },
];

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang as Locale);

  let exams: { id: string; slug: string; nameEn: string; nameKn: string; _count: { tests: number } }[] = [];
  try {
    exams = await prisma.exam.findMany({
      where: { isActive: true },
      include: { _count: { select: { tests: true } } },
      take: 6,
    });
  } catch {
    // DB not yet seeded - show static list
  }

  const displayExams = exams.length > 0 ? exams : KARNATAKA_EXAMS.map((e, i) => ({
    ...e,
    id: String(i),
    _count: { tests: 0 },
  }));

  const stats = [
    { value: "500+", label: dict.home.stat_tests },
    { value: "10K+", label: dict.home.stat_students },
    { value: "15+", label: dict.home.stat_exams },
    { value: "25K+", label: dict.home.stat_questions },
  ];

  const features = [
    { icon: BookOpen, title: dict.home.feature_mock, desc: dict.home.feature_mock_desc, color: "bg-orange-100 text-orange-600" },
    { icon: Video, title: dict.home.feature_live, desc: dict.home.feature_live_desc, color: "bg-red-100 text-red-600" },
    { icon: BarChart3, title: dict.home.feature_analytics, desc: dict.home.feature_analytics_desc, color: "bg-blue-100 text-blue-600" },
    { icon: Globe, title: dict.home.feature_bilingual, desc: dict.home.feature_bilingual_desc, color: "bg-green-100 text-green-600" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 text-white py-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            {lang === "en" ? "Karnataka's #1 Govt Exam Platform" : "ಕರ್ನಾಟಕದ #1 ಸರ್ಕಾರಿ ಪರೀಕ್ಷಾ ತಯಾರಿ"}
          </div>
          <h1 className={`text-4xl md:text-5xl font-bold mb-6 leading-tight ${lang === "kn" ? "font-kannada" : ""}`}>
            {dict.home.hero_title}
          </h1>
          <p className={`text-lg md:text-xl text-orange-100 mb-8 max-w-3xl mx-auto ${lang === "kn" ? "font-kannada" : ""}`}>
            {dict.home.hero_subtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href={`/${lang}/exams`}
              className="bg-white text-orange-600 font-semibold px-8 py-3.5 rounded-xl hover:bg-orange-50 transition-colors text-lg"
            >
              {dict.home.cta_start}
            </Link>
            <Link
              href={`/${lang}/live`}
              className="border-2 border-white text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-white/10 transition-colors text-lg"
            >
              {lang === "en" ? "Watch Live Classes" : "ನೇರ ತರಗತಿ ನೋಡಿ"}
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-bold text-orange-600">{stat.value}</div>
              <div className={`text-gray-600 text-sm mt-1 ${lang === "kn" ? "font-kannada" : ""}`}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className={`text-2xl md:text-3xl font-bold text-center text-gray-900 mb-12 ${lang === "kn" ? "font-kannada" : ""}`}>
            {dict.home.features_title}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className={`font-semibold text-gray-900 mb-2 ${lang === "kn" ? "font-kannada" : ""}`}>{f.title}</h3>
                <p className={`text-sm text-gray-600 leading-relaxed ${lang === "kn" ? "font-kannada" : ""}`}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Exams Grid */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className={`text-2xl md:text-3xl font-bold text-center text-gray-900 mb-4 ${lang === "kn" ? "font-kannada" : ""}`}>
            {dict.home.exams_title}
          </h2>
          <p className="text-center text-gray-600 mb-10">
            {lang === "en" ? "Practice tests crafted by Karnataka exam experts" : "ಕರ್ನಾಟಕ ಪರೀಕ್ಷಾ ತಜ್ಞರಿಂದ ರಚಿತ ಅಭ್ಯಾಸ ಪರೀಕ್ಷೆಗಳು"}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {displayExams.map((exam) => (
              <Link
                key={exam.id}
                href={`/${lang}/exams/${exam.slug}`}
                className="group bg-gray-50 hover:bg-orange-50 border border-gray-200 hover:border-orange-300 rounded-2xl p-5 transition-all"
              >
                <div className="font-bold text-lg text-gray-900 group-hover:text-orange-600 transition-colors">
                  {lang === "en" ? exam.nameEn : exam.nameKn}
                </div>
                {lang === "en" && (
                  <div className="text-sm text-gray-500 mt-1">{exam.nameKn}</div>
                )}
                <div className="flex items-center gap-1 mt-3 text-xs text-gray-500">
                  <FileText className="w-3.5 h-3.5" />
                  <span>{exam._count.tests} {lang === "en" ? "tests" : "ಟೆಸ್ಟ್"}</span>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              href={`/${lang}/exams`}
              className="inline-flex items-center gap-2 bg-orange-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-orange-700 transition-colors"
            >
              {lang === "en" ? "View All Exams" : "ಎಲ್ಲಾ ಪರೀಕ್ಷೆಗಳು ನೋಡಿ"}
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-gradient-to-r from-orange-600 to-amber-500 py-14 px-4">
        <div className="max-w-3xl mx-auto text-center text-white">
          <Trophy className="w-12 h-12 mx-auto mb-4 text-yellow-200" />
          <h2 className={`text-2xl md:text-3xl font-bold mb-4 ${lang === "kn" ? "font-kannada" : ""}`}>
            {lang === "en"
              ? "Start Your Govt Job Journey Today"
              : "ಇಂದೇ ನಿಮ್ಮ ಸರ್ಕಾರಿ ಉದ್ಯೋಗ ಪ್ರಯಾಣ ಪ್ರಾರಂಭಿಸಿ"}
          </h2>
          <p className={`text-orange-100 mb-6 ${lang === "kn" ? "font-kannada" : ""}`}>
            {lang === "en"
              ? "Join thousands of students preparing for Karnataka government exams"
              : "ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ಪರೀಕ್ಷೆಗಳಿಗೆ ತಯಾರಿ ನಡೆಸುತ್ತಿರುವ ಸಾವಿರಾರು ವಿದ್ಯಾರ್ಥಿಗಳೊಂದಿಗೆ ಸೇರಿ"}
          </p>
          <Link
            href={`/api/auth/signin?callbackUrl=/${lang}/dashboard`}
            className="bg-white text-orange-600 font-semibold px-8 py-3 rounded-xl hover:bg-orange-50 transition-colors inline-block"
          >
            {lang === "en" ? "Sign Up Free" : "ಉಚಿತ ನೋಂದಣಿ"}
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="font-bold text-white text-lg">🎯 KarnatakaExams</div>
          <div className="flex gap-6 text-sm">
            <Link href={`/${lang}/exams`} className="hover:text-white transition-colors">
              {lang === "en" ? "Exams" : "ಪರೀಕ್ಷೆಗಳು"}
            </Link>
            <Link href={`/${lang}/live`} className="hover:text-white transition-colors">
              {lang === "en" ? "Live Classes" : "ನೇರ ತರಗತಿ"}
            </Link>
          </div>
          <div className="text-sm flex items-center gap-1">
            <Users className="w-4 h-4" />
            {lang === "en" ? "Made for Karnataka" : "ಕರ್ನಾಟಕಕ್ಕಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ"}
          </div>
        </div>
      </footer>
    </div>
  );
}
