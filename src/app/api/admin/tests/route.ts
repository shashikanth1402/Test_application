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
  const test = await prisma.test.create({
    data: {
      examId: body.examId,
      titleEn: body.titleEn,
      titleKn: body.titleKn,
      descriptionEn: body.descriptionEn || null,
      descriptionKn: body.descriptionKn || null,
      duration: Number(body.duration),
      totalMarks: Number(body.totalMarks),
      negativeMarking: Number(body.negativeMarking) || 0,
      isPremium: body.isPremium ?? false,
      testType: body.testType || "mock",
      isActive: body.isActive ?? false,
    },
  });
  return NextResponse.json(test, { status: 201 });
}
