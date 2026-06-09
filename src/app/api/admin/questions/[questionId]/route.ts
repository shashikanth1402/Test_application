import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== "admin") return null;
  return session;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ questionId: string }> }
) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { questionId } = await params;
  const question = await prisma.question.findUnique({
    where: { id: questionId },
    include: { options: { orderBy: { order: "asc" } } },
  });
  if (!question)
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(question);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ questionId: string }> }
) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { questionId } = await params;
  const body = await req.json();

  // Update question and replace all options in a transaction
  const question = await prisma.$transaction(async (tx) => {
    await tx.question.update({
      where: { id: questionId },
      data: {
        textEn: body.textEn,
        textKn: body.textKn || "",
        explanationEn: body.explanationEn || null,
        explanationKn: body.explanationKn || null,
        marks: Number(body.marks) || 1,
        order: Number(body.order),
        subject: body.subject || null,
      },
    });

    // Delete existing options and recreate
    await tx.option.deleteMany({ where: { questionId } });
    await tx.option.createMany({
      data: (body.options as { textEn: string; textKn: string; isCorrect: boolean; order: number }[]).map(
        (opt, i) => ({
          questionId,
          textEn: opt.textEn,
          textKn: opt.textKn || "",
          isCorrect: opt.isCorrect,
          order: opt.order ?? i + 1,
        })
      ),
    });

    return tx.question.findUnique({
      where: { id: questionId },
      include: { options: { orderBy: { order: "asc" } } },
    });
  });

  return NextResponse.json(question);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ questionId: string }> }
) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { questionId } = await params;
  await prisma.question.delete({ where: { id: questionId } });
  return NextResponse.json({ success: true });
}
