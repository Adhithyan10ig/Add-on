"use client";

import { useEffect, useState } from "react";
import type { Note } from "@/lib/storage";

export default function NotesClient() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/notes")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Note[]) => {
        if (active) setNotes(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        subject: subject.trim(),
        body: body.trim(),
      }),
    });
    if (!res.ok) return;
    const created: Note = await res.json();
    setNotes((prev) => [created, ...prev]);
    setTitle("");
    setSubject("");
    setBody("");
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this note?")) return;
    const res = await fetch(`/api/notes?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) return;
    setNotes((prev) => prev.filter((x) => x.id !== id));
  }

  function handleExport() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(notes, null, 2)], { type: "application/json" })
    );
    link.download = "studysync-notes.json";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data: unknown = JSON.parse(await file.text());
      if (!Array.isArray(data)) throw new Error("Invalid format");
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Import failed");
      const result: { imported: number; notes: Note[] } = await res.json();
      setNotes(result.notes);
      alert(`Imported ${result.imported} note(s).`);
    } catch {
      alert("That file is not a valid StudySync notes file.");
    }
    e.target.value = "";
  }

  const lower = query.toLowerCase();
  const shown = notes.filter((n) =>
    (n.title + n.subject + n.body).toLowerCase().includes(lower)
  );

  return (
    <>
      <h1>Notes</h1>
      <p className="sub">
        Share with classmates by exporting a file they can import.
      </p>
      <form id="noteForm" className="card" onSubmit={handleSubmit}>
        <input
          id="title"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          id="subject"
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
        />
        <textarea
          id="body"
          placeholder="Write your note..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
        />
        <button type="submit">Add note</button>
      </form>
      <div className="row">
        <button
          id="exportBtn"
          type="button"
          className="secondary"
          onClick={handleExport}
        >
          Export notes
        </button>
        <label>
          Import:{" "}
          <input
            id="importFile"
            type="file"
            accept=".json"
            onChange={handleImport}
          />
        </label>
      </div>
      <div className="row">
        <input
          id="search"
          placeholder="🔍 Search notes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div id="noteList" className="list">
        {!shown.length ? (
          <p className="sub">No notes found. Add your first note above.</p>
        ) : (
          shown.map((n) => (
            <div className="card" key={n.id}>
              <h3>{n.title}</h3>
              <span className="tag">{n.subject}</span>
              <p className="pre">{n.body}</p>
              <div className="row">
                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    navigator.clipboard.writeText(`${n.title}\n\n${n.body}`)
                  }
                >
                  Copy
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={() => handleDelete(n.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
