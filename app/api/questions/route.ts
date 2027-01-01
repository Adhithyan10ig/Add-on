import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const questions = await prisma.question.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(questions);
}

export async function POST(request: Request) {
  const data = await request.json();
  const subject = String(data?.subject ?? "").trim();
  const question = String(data?.question ?? "").trim();
  const answer = String(data?.answer ?? "").trim();

  if (!subject || !question || !answer) {
    return NextResponse.json(
      { error: "Subject, question, and answer are required" },
      { status: 400 }
    );
  }

  const created = await prisma.question.create({
    data: { subject, question, answer },
  });
  return NextResponse.json(created, { status: 201 });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  await prisma.question.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
