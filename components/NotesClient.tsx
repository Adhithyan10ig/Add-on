"use client";

import { useEffect, useState } from "react";
import { newId, Note, readStore, writeStore } from "@/lib/storage";

export default function NotesClient() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setNotes(readStore<Note>("notes"));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  function persist(next: Note[]) {
    setNotes(next);
    writeStore("notes", next);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Note[] = [
      {
        id: newId(),
        title: title.trim(),
        subject: subject.trim(),
        body: body.trim(),
      },
      ...notes,
    ];
    persist(next);
    setTitle("");
    setSubject("");
    setBody("");
  }

  function handleDelete(id: string) {
    if (!confirm("Delete this note?")) return;
    persist(notes.filter((x) => x.id !== id));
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
      const valid = data
        .filter(
          (n): n is Partial<Note> & { title: string; body: string } =>
            Boolean(n) &&
            typeof n === "object" &&
            typeof (n as Note).title === "string" &&
            typeof (n as Note).body === "string"
        )
        .map((n) => ({
          id: newId(),
          title: n.title,
          subject: String(n.subject || "General"),
          body: n.body,
        }));
      persist([...valid, ...notes]);
      alert(`Imported ${valid.length} note(s).`);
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
