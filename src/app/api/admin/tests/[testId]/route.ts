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
  { params }: { params: Promise<{ testId: string }> }
) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { testId } = await params;
  const test = await prisma.test.findUnique({
    where: { id: testId },
    include: { _count: { select: { questions: true } } },
  });
  if (!test) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(test);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ testId: string }> }
) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { testId } = await params;
  const body = await req.json();

  const data: Record<string, unknown> = {};
  if (body.titleEn !== undefined) data.titleEn = body.titleEn;
  if (body.titleKn !== undefined) data.titleKn = body.titleKn;
  if (body.descriptionEn !== undefined) data.descriptionEn = body.descriptionEn || null;
  if (body.descriptionKn !== undefined) data.descriptionKn = body.descriptionKn || null;
  if (body.duration !== undefined) data.duration = Number(body.duration);
  if (body.totalMarks !== undefined) data.totalMarks = Number(body.totalMarks);
  if (body.negativeMarking !== undefined) data.negativeMarking = Number(body.negativeMarking);
  if (body.isPremium !== undefined) data.isPremium = body.isPremium;
  if (body.testType !== undefined) data.testType = body.testType;
  if (body.isActive !== undefined) data.isActive = body.isActive;

  const test = await prisma.test.update({ where: { id: testId }, data });
  return NextResponse.json(test);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ testId: string }> }
) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { testId } = await params;
  await prisma.test.delete({ where: { id: testId } });
  return NextResponse.json({ success: true });
}
