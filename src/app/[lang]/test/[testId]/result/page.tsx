import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasLocale, getDictionary, type Locale } from "@/dictionaries";
import { cn, formatTime, getScoreBg } from "@/lib/utils";
import { Trophy, Clock, CheckCircle2, XCircle, MinusCircle, ArrowLeft, RotateCcw } from "lucide-react";

export default async function ResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string; testId: string }>;
  searchParams: Promise<{ attemptId?: string }>;
}) {
  const { lang, testId } = await params;
  const { attemptId } = await searchParams;

  if (!hasLocale(lang)) notFound();
  if (!attemptId) redirect(`/${lang}/exams`);

  const session = await getServerSession(authOptions);
  if (!session) redirect(`/api/auth/signin`);

  const dict = await getDictionary(lang as Locale);

  const attempt = await prisma.testAttempt.findFirst({
    where: { id: attemptId, userId: session.user.id, testId, status: "completed" },
    include: {
      test: {
        include: {
          exam: true,
          questions: {
            orderBy: { order: "asc" },
            include: { options: { orderBy: { order: "asc" } } },
          },
        },
      },
      answers: true,
    },
  });

  if (!attempt) notFound();

  const correct = attempt.answers.filter((a) => a.isCorrect === true).length;
  const wrong = attempt.answers.filter((a) => a.isCorrect === false).length;
  const skipped = attempt.answers.filter((a) => a.optionId === null).length;
  const total = attempt.test.questions.length;
  const percentage = Math.round(((attempt.score ?? 0) / (attempt.totalMarks ?? 1)) * 100);
  const passed = percentage >= 40;

  // Build answer map
  const answerMap = new Map(attempt.answers.map((a) => [a.questionId, a]));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Score header */}
      <div className={cn("py-12 px-4 text-white text-center", passed ? "bg-gradient-to-br from-green-500 to-emerald-600" : "bg-gradient-to-br from-orange-500 to-red-500")}>
        <Trophy className="w-14 h-14 mx-auto mb-3 opacity-90" />
        <h1 className={cn("text-3xl font-bold mb-1", lang === "kn" ? "font-kannada" : "")}>
          {passed ? dict.result.pass : dict.result.fail}
        </h1>
        <div className="text-6xl font-black my-4">
          {attempt.score ?? 0}<span className="text-3xl font-medium opacity-80">/{attempt.totalMarks}</span>
        </div>
        <span className={cn("text-sm font-semibold px-3 py-1 rounded-full bg-white/20")}>
          {percentage}%
        </span>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: CheckCircle2, label: dict.result.correct, value: correct, color: "text-green-600 bg-green-50 border-green-200" },
            { icon: XCircle, label: dict.result.wrong, value: wrong, color: "text-red-600 bg-red-50 border-red-200" },
            { icon: MinusCircle, label: dict.result.skipped, value: skipped, color: "text-gray-600 bg-gray-50 border-gray-200" },
            { icon: Clock, label: dict.result.time_taken, value: formatTime(attempt.timeTaken ?? 0), color: "text-blue-600 bg-blue-50 border-blue-200" },
          ].map((stat) => (
            <div key={stat.label} className={cn("rounded-xl border p-4 text-center", stat.color)}>
              <stat.icon className="w-6 h-6 mx-auto mb-1" />
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className={cn("text-xs mt-0.5", lang === "kn" ? "font-kannada" : "")}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3 mb-10">
          <Link
            href={`/${lang}/exams/${attempt.test.exam.slug}`}
            className="flex items-center gap-2 px-5 py-2.5 border border-gray-200 bg-white rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {dict.result.back_to_tests}
          </Link>
          <Link
            href={`/${lang}/test/${testId}`}
            className="flex items-center gap-2 px-5 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-medium hover:bg-orange-700 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            {dict.result.reattempt}
          </Link>
        </div>

        {/* Solutions */}
        <h2 className={cn("text-xl font-bold text-gray-900 mb-4", lang === "kn" ? "font-kannada" : "")}>
          {dict.result.view_solutions}
        </h2>

        <div className="space-y-4">
          {attempt.test.questions.map((question, idx) => {
            const userAnswer = answerMap.get(question.id);
            const selectedOption = question.options.find((o) => o.id === userAnswer?.optionId);
            const correctOption = question.options.find((o) => o.isCorrect);
            const status = !userAnswer?.optionId ? "skipped" : userAnswer.isCorrect ? "correct" : "wrong";

            return (
              <div
                key={question.id}
                className={cn(
                  "bg-white rounded-xl border-l-4 border border-gray-200 p-5",
                  status === "correct" && "border-l-green-500",
                  status === "wrong" && "border-l-red-500",
                  status === "skipped" && "border-l-gray-300"
                )}
              >
                <div className="flex items-start gap-2 mb-4">
                  <span className="shrink-0 text-xs font-bold bg-gray-100 text-gray-600 w-6 h-6 rounded-full flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <p className={cn("text-gray-900 text-sm leading-relaxed", lang === "kn" ? "font-kannada" : "")}>
                    {lang === "en" ? question.textEn : question.textKn}
                  </p>
                </div>

                <div className="space-y-2 ml-8">
                  {question.options.map((option, oIdx) => {
                    const isSelected = option.id === userAnswer?.optionId;
                    const isCorrect = option.isCorrect;
                    const label = String.fromCharCode(65 + oIdx);

                    return (
                      <div
                        key={option.id}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-lg text-sm",
                          isCorrect && "bg-green-50 text-green-800 font-medium",
                          isSelected && !isCorrect && "bg-red-50 text-red-800",
                          !isSelected && !isCorrect && "text-gray-600"
                        )}
                      >
                        <span className="font-semibold w-5">{label}.</span>
                        <span className={lang === "kn" ? "font-kannada" : ""}>
                          {lang === "en" ? option.textEn : option.textKn}
                        </span>
                        {isCorrect && <CheckCircle2 className="w-4 h-4 text-green-600 ml-auto shrink-0" />}
                        {isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-500 ml-auto shrink-0" />}
                      </div>
                    );
                  })}
                </div>

                {(question.explanationEn || question.explanationKn) && (
                  <div className="mt-3 ml-8 p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
                    <span className="font-semibold">
                      {lang === "en" ? "Explanation: " : "ವಿವರಣೆ: "}
                    </span>
                    <span className={lang === "kn" ? "font-kannada" : ""}>
                      {lang === "en" ? question.explanationEn : question.explanationKn}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
