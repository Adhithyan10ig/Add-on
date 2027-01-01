import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const tasks = await prisma.task.findMany({
    orderBy: { when: "asc" },
  });
  return NextResponse.json(tasks);
}

export async function POST(request: Request) {
  const data = await request.json();
  const subject = String(data?.subject ?? "").trim();
  const topic = String(data?.topic ?? "").trim();
  const when = new Date(data?.when);
  const hours = Number(data?.hours);

  if (!subject || !topic || Number.isNaN(when.getTime()) || Number.isNaN(hours)) {
    return NextResponse.json(
      { error: "Valid subject, topic, date/time, and hours are required" },
      { status: 400 }
    );
  }

  const task = await prisma.task.create({
    data: { subject, topic, when, hours, done: false },
  });
  return NextResponse.json(task, { status: 201 });
}

export async function PATCH(request: Request) {
  const data = await request.json();
  const id = String(data?.id ?? "");
  const done = Boolean(data?.done);

  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const task = await prisma.task.update({
    where: { id },
    data: { done },
  });
  return NextResponse.json(task);
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  await prisma.task.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
