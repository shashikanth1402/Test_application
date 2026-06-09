import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ testId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { testId } = await params;
  const { attemptId, answers, timeTaken } = await req.json();

  // Validate attempt belongs to user
  const attempt = await prisma.testAttempt.findFirst({
    where: { id: attemptId, userId: session.user.id, testId, status: "in_progress" },
  });
  if (!attempt) return NextResponse.json({ error: "Invalid attempt" }, { status: 400 });

  // Fetch test with questions and correct options
  const test = await prisma.test.findUnique({
    where: { id: testId },
    include: {
      questions: {
        include: { options: true },
      },
    },
  });
  if (!test) return NextResponse.json({ error: "Test not found" }, { status: 404 });

  // Score calculation
  let score = 0;
  const userAnswers: {
    attemptId: string;
    questionId: string;
    optionId: string | null;
    isCorrect: boolean | null;
  }[] = [];

  for (const question of test.questions) {
    const selectedOptionId = answers[question.id] ?? null;
    let isCorrect: boolean | null = null;

    if (selectedOptionId) {
      const selectedOption = question.options.find((o) => o.id === selectedOptionId);
      isCorrect = selectedOption?.isCorrect ?? false;
      if (isCorrect) {
        score += question.marks;
      } else {
        score -= test.negativeMarking;
      }
    }

    userAnswers.push({
      attemptId,
      questionId: question.id,
      optionId: selectedOptionId,
      isCorrect,
    });
  }

  // Persist answers and update attempt
  await prisma.$transaction([
    prisma.userAnswer.createMany({ data: userAnswers }),
    prisma.testAttempt.update({
      where: { id: attemptId },
      data: {
        score: Math.max(0, score),
        totalMarks: test.totalMarks,
        timeTaken,
        status: "completed",
        completedAt: new Date(),
      },
    }),
  ]);

  return NextResponse.json({ success: true, score: Math.max(0, score) });
}
