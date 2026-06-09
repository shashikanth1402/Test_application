import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== "admin") return null;
  return session;
}

export async function GET() {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const exams = await prisma.exam.findMany({
    include: { _count: { select: { tests: true } } },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(exams);
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const exam = await prisma.exam.create({
    data: {
      slug: body.slug,
      nameEn: body.nameEn,
      nameKn: body.nameKn,
      descriptionEn: body.descriptionEn || null,
      descriptionKn: body.descriptionKn || null,
      category: body.category,
      isActive: body.isActive ?? true,
    },
  });
  return NextResponse.json(exam, { status: 201 });
}
