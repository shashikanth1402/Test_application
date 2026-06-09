import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== "admin") return null;
  return session;
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();

  // Get current question count for auto order
  const count = await prisma.question.count({ where: { testId: body.testId } });

  const question = await prisma.question.create({
    data: {
      testId: body.testId,
      textEn: body.textEn,
      textKn: body.textKn || "",
      explanationEn: body.explanationEn || null,
      explanationKn: body.explanationKn || null,
      marks: Number(body.marks) || 1,
      order: body.order ?? count + 1,
      subject: body.subject || null,
      options: {
        create: (body.options as { textEn: string; textKn: string; isCorrect: boolean; order: number }[]).map(
          (opt, i) => ({
            textEn: opt.textEn,
            textKn: opt.textKn || "",
            isCorrect: opt.isCorrect,
            order: opt.order ?? i + 1,
          })
        ),
      },
    },
    include: { options: true },
  });

  return NextResponse.json(question, { status: 201 });
}
