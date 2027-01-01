import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const notes = await prisma.note.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(notes);
}

export async function POST(request: Request) {
  const data = await request.json();

  if (Array.isArray(data)) {
    const valid = data
      .filter(
        (n) =>
          n &&
          typeof n === "object" &&
          typeof n.title === "string" &&
          typeof n.body === "string"
      )
      .map((n) => ({
        title: n.title.trim(),
        subject: String(n.subject || "General").trim(),
        body: n.body.trim(),
      }));

    if (valid.length === 0) {
      return NextResponse.json({ error: "No valid notes" }, { status: 400 });
    }

    await prisma.note.createMany({ data: valid });
    const notes = await prisma.note.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ imported: valid.length, notes }, { status: 201 });
  }

  const title = String(data?.title ?? "").trim();
  const subject = String(data?.subject ?? "").trim();
  const body = String(data?.body ?? "").trim();

  if (!title || !subject || !body) {
    return NextResponse.json(
      { error: "Title, subject, and body are required" },
      { status: 400 }
    );
  }

  const note = await prisma.note.create({
    data: { title, subject, body },
  });
  return NextResponse.json(note, { status: 201 });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  await prisma.note.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
