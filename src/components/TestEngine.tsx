"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { cn, formatTime } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Clock, Send, Grid3X3, X } from "lucide-react";
import type { Locale } from "@/dictionaries";

type Option = {
  id: string;
  textEn: string;
  textKn: string;
  order: number;
};

type Question = {
  id: string;
  textEn: string;
  textKn: string;
  explanationEn: string | null;
  explanationKn: string | null;
  marks: number;
  order: number;
  options: Option[];
};

type Test = {
  id: string;
  titleEn: string;
  titleKn: string;
  duration: number;
  totalMarks: number;
  negativeMarking: number;
  questions: Question[];
  exam: { nameEn: string; nameKn: string };
};

type Attempt = { id: string };

const LABELS = {
  en: {
    question: "Question",
    of: "of",
    time_left: "Time Left",
    submit: "Submit Test",
    next: "Next",
    prev: "Previous",
    answered: "Answered",
    unanswered: "Not Answered",
    skipped: "Skipped",
    confirm: "Submit test? You still have unanswered questions.",
    submitting: "Submitting...",
    palette: "Question Palette",
  },
  kn: {
    question: "ಪ್ರಶ್ನೆ",
    of: "ರಲ್ಲಿ",
    time_left: "ಉಳಿದ ಸಮಯ",
    submit: "ಟೆಸ್ಟ್ ಸಲ್ಲಿಸಿ",
    next: "ಮುಂದೆ",
    prev: "ಹಿಂದೆ",
    answered: "ಉತ್ತರಿಸಿದ",
    unanswered: "ಉತ್ತರಿಸಿಲ್ಲ",
    skipped: "ಬಿಟ್ಟ",
    confirm: "ಟೆಸ್ಟ್ ಸಲ್ಲಿಸಲು ಖಚಿತವಾಗಿ ಬಯಸುವಿರಾ?",
    submitting: "ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...",
    palette: "ಪ್ರಶ್ನಾ ಪ್ಯಾಲೆಟ್",
  },
};

export default function TestEngine({
  test,
  attempt,
  lang,
}: {
  test: Test;
  attempt: Attempt;
  lang: Locale;
}) {
  const router = useRouter();
  const t = LABELS[lang];
  const total = test.questions.length;
  const totalSeconds = test.duration * 60;

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [timeLeft, setTimeLeft] = useState(totalSeconds);
  const [submitting, setSubmitting] = useState(false);
  const [showPalette, setShowPalette] = useState(false);

  const submitRef = useRef(false);

  const submitTest = useCallback(async () => {
    if (submitRef.current) return;
    submitRef.current = true;
    setSubmitting(true);

    await fetch(`/api/tests/${test.id}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        attemptId: attempt.id,
        answers,
        timeTaken: totalSeconds - timeLeft,
      }),
    });

    router.push(`/${lang}/test/${test.id}/result?attemptId=${attempt.id}`);
  }, [answers, attempt.id, lang, test.id, timeLeft, totalSeconds, router]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft <= 0) {
      submitTest();
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, submitTest]);

  function selectOption(questionId: string, optionId: string) {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: prev[questionId] === optionId ? null : optionId,
    }));
  }

  const question = test.questions[current];
  const answeredCount = Object.values(answers).filter(Boolean).length;
  const unansweredCount = total - answeredCount;

  const timerColor =
    timeLeft < 60 ? "text-red-600" : timeLeft < 300 ? "text-amber-600" : "text-green-600";

  function getQuestionStatus(q: Question) {
    const a = answers[q.id];
    if (a) return "answered";
    if (a === null) return "skipped";
    return "unanswered";
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top bar */}
      <div className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="text-sm font-semibold text-gray-700 truncate max-w-[200px] md:max-w-xs">
            {lang === "en" ? test.titleEn : test.titleKn}
          </div>

          <div className={cn("flex items-center gap-2 font-mono font-bold text-lg", timerColor)}>
            <Clock className="w-5 h-5" />
            {formatTime(timeLeft)}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPalette(!showPalette)}
              className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-orange-600 border border-gray-200 rounded-lg px-3 py-1.5 transition-colors"
            >
              <Grid3X3 className="w-4 h-4" />
              <span className="hidden sm:inline">{t.palette}</span>
            </button>
            <button
              onClick={() => {
                const unanswered = total - Object.values(answers).filter(Boolean).length;
                if (unanswered > 0 && !confirm(t.confirm)) return;
                submitTest();
              }}
              disabled={submitting}
              className="flex items-center gap-1.5 bg-orange-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {submitting ? t.submitting : t.submit}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 flex gap-6">
        {/* Question area */}
        <div className="flex-1 min-w-0">
          {/* Progress */}
          <div className="flex items-center justify-between mb-4 text-sm text-gray-500">
            <span className={lang === "kn" ? "font-kannada" : ""}>
              {t.question} {current + 1} {t.of} {total}
            </span>
            <div className="flex gap-3 text-xs">
              <span className="text-green-600">{answeredCount} {t.answered}</span>
              <span className="text-gray-400">{unansweredCount} {t.unanswered}</span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-1.5 bg-gray-200 rounded-full mb-6">
            <div
              className="h-full bg-orange-500 rounded-full transition-all"
              style={{ width: `${((current + 1) / total) * 100}%` }}
            />
          </div>

          {/* Question card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 shadow-sm">
            <div className="flex items-start gap-3 mb-6">
              <span className="shrink-0 w-8 h-8 rounded-full bg-orange-100 text-orange-700 text-sm font-bold flex items-center justify-center">
                {current + 1}
              </span>
              <p className={cn("text-gray-900 leading-relaxed text-base md:text-lg", lang === "kn" ? "font-kannada" : "")}>
                {lang === "en" ? question.textEn : question.textKn}
              </p>
            </div>

            <div className="space-y-3">
              {question.options.map((option, idx) => {
                const isSelected = answers[question.id] === option.id;
                const optionLabel = String.fromCharCode(65 + idx);

                return (
                  <button
                    key={option.id}
                    onClick={() => selectOption(question.id, option.id)}
                    className={cn(
                      "w-full text-left flex items-start gap-3 p-4 rounded-xl border-2 transition-all",
                      isSelected
                        ? "border-orange-500 bg-orange-50"
                        : "border-gray-200 bg-gray-50 hover:border-orange-300 hover:bg-orange-50/50"
                    )}
                  >
                    <span className={cn(
                      "shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-semibold",
                      isSelected ? "bg-orange-500 text-white" : "bg-white border-2 border-gray-300 text-gray-600"
                    )}>
                      {optionLabel}
                    </span>
                    <span className={cn("leading-relaxed text-gray-800", lang === "kn" ? "font-kannada" : "")}>
                      {lang === "en" ? option.textEn : option.textKn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between mt-6">
            <button
              onClick={() => setCurrent((c) => Math.max(0, c - 1))}
              disabled={current === 0}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              {t.prev}
            </button>
            <button
              onClick={() => setCurrent((c) => Math.min(total - 1, c + 1))}
              disabled={current === total - 1}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 text-white font-medium hover:bg-orange-700 disabled:opacity-40 transition-colors"
            >
              {t.next}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Question Palette - desktop sidebar */}
        <div className="hidden lg:block w-56 shrink-0">
          <div className="bg-white rounded-2xl border border-gray-200 p-4 sticky top-24">
            <h3 className={cn("text-sm font-semibold text-gray-700 mb-3", lang === "kn" ? "font-kannada" : "")}>
              {t.palette}
            </h3>
            <div className="flex gap-2 text-xs mb-3 flex-wrap">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-500 inline-block" />{t.answered}</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-gray-300 inline-block" />{t.unanswered}</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {test.questions.map((q, idx) => {
                const status = getQuestionStatus(q);
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrent(idx)}
                    className={cn(
                      "w-8 h-8 rounded-lg text-xs font-medium transition-colors",
                      idx === current && "ring-2 ring-orange-500",
                      status === "answered" ? "bg-green-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-orange-100"
                    )}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile palette modal */}
      {showPalette && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end lg:hidden">
          <div className="bg-white w-full rounded-t-2xl p-6 max-h-[60vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className={cn("font-semibold text-gray-900", lang === "kn" ? "font-kannada" : "")}>{t.palette}</h3>
              <button onClick={() => setShowPalette(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-8 gap-2">
              {test.questions.map((q, idx) => {
                const status = getQuestionStatus(q);
                return (
                  <button
                    key={q.id}
                    onClick={() => { setCurrent(idx); setShowPalette(false); }}
                    className={cn(
                      "w-9 h-9 rounded-lg text-xs font-medium",
                      idx === current && "ring-2 ring-orange-500",
                      status === "answered" ? "bg-green-500 text-white" : "bg-gray-100 text-gray-600"
                    )}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
