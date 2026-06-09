"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Question, Option } from "@/generated/prisma/client";

const SUBJECTS = ["gk", "reasoning", "maths", "kannada", "english", "science"];

type QuestionWithOptions = Question & { options: Option[] };

export default function EditQuestionForm({
  lang,
  question,
}: {
  lang: string;
  question: QuestionWithOptions;
}) {
  const router = useRouter();

  const [form, setForm] = useState({
    textEn: question.textEn,
    textKn: question.textKn,
    explanationEn: question.explanationEn ?? "",
    explanationKn: question.explanationKn ?? "",
    marks: question.marks,
    order: question.order,
    subject: question.subject ?? "",
    options: question.options.map((o) => ({
      textEn: o.textEn,
      textKn: o.textKn,
      isCorrect: o.isCorrect,
      order: o.order,
    })),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function setOption(index: number, field: string, value: string | boolean) {
    setForm((f) => {
      const opts = f.options.map((o, i) => {
        if (field === "isCorrect") return { ...o, isCorrect: i === index };
        if (i === index) return { ...o, [field]: value };
        return o;
      });
      return { ...f, options: opts };
    });
  }

  function validate() {
    if (!form.textEn.trim()) return "Question text (English) is required.";
    for (let i = 0; i < form.options.length; i++) {
      if (!form.options[i].textEn.trim())
        return `Option ${String.fromCharCode(65 + i)} English text is required.`;
    }
    if (!form.options.some((o) => o.isCorrect)) return "Please mark one option as correct.";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }

    setSaving(true);
    setError("");
    setSuccess(false);
    try {
      const res = await fetch(`/api/admin/questions/${question.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSuccess(true);
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || "Failed to update question.");
      }
    } finally {
      setSaving(false);
    }
  }

  const optionLabels = ["A", "B", "C", "D"];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link
          href={`/${lang}/admin/tests/${question.testId}/questions`}
          className="text-gray-500 hover:text-gray-700 text-sm"
        >
          ← Questions
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Edit Question</h1>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 text-sm">{error}</div>
          )}
          {success && (
            <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-3 text-sm">
              Question updated successfully.
            </div>
          )}

          {/* Question Text */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Question Text *</label>
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">English</label>
                <textarea
                  value={form.textEn}
                  onChange={(e) => setForm((f) => ({ ...f, textEn: e.target.value }))}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Kannada</label>
                <textarea
                  value={form.textKn}
                  onChange={(e) => setForm((f) => ({ ...f, textKn: e.target.value }))}
                  rows={2}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-kannada focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Options */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Options * <span className="text-gray-400 font-normal text-xs">(select the correct answer)</span>
            </label>
            <div className="space-y-3">
              {form.options.map((opt, i) => (
                <div
                  key={i}
                  className={`border rounded-xl p-4 transition-colors ${
                    opt.isCorrect ? "border-green-400 bg-green-50" : "border-gray-200 bg-gray-50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex items-center gap-2 mt-2 shrink-0">
                      <input
                        type="radio"
                        name="correctOption"
                        checked={opt.isCorrect}
                        onChange={() => setOption(i, "isCorrect", true)}
                        className="accent-green-600"
                      />
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          opt.isCorrect ? "bg-green-500 text-white" : "bg-white border border-gray-300 text-gray-600"
                        }`}
                      >
                        {optionLabels[i]}
                      </span>
                    </div>
                    <div className="flex-1 grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={opt.textEn}
                        onChange={(e) => setOption(i, "textEn", e.target.value)}
                        className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                        placeholder={`Option ${optionLabels[i]} (English)`}
                      />
                      <input
                        type="text"
                        value={opt.textKn}
                        onChange={(e) => setOption(i, "textKn", e.target.value)}
                        className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-kannada bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                        placeholder={`ಆಯ್ಕೆ ${optionLabels[i]}`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Explanation */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Explanation</label>
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">English</label>
                <textarea
                  value={form.explanationEn}
                  onChange={(e) => setForm((f) => ({ ...f, explanationEn: e.target.value }))}
                  rows={2}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Kannada</label>
                <textarea
                  value={form.explanationKn}
                  onChange={(e) => setForm((f) => ({ ...f, explanationKn: e.target.value }))}
                  rows={2}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-kannada focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Marks, Order & Subject */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Marks</label>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={form.marks}
                onChange={(e) => setForm((f) => ({ ...f, marks: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Order</label>
              <input
                type="number"
                min={1}
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
              <select
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">— None —</option>
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2 border-t border-gray-100">
            <button
              type="submit"
              disabled={saving}
              className="bg-orange-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 disabled:opacity-50 transition-colors"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <Link
              href={`/${lang}/admin/tests/${question.testId}/questions`}
              className="bg-white text-gray-700 border border-gray-300 px-5 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Back to Questions
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
