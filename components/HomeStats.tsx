"use client";

import { useEffect, useState } from "react";
import type { Note, Question, Task } from "@/lib/storage";

export default function HomeStats() {
  const [counts, setCounts] = useState({
    notes: 0,
    questions: 0,
    pending: 0,
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/notes").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/questions").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/tasks").then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([notes, questions, tasks]: [Note[], Question[], Task[]]) => {
        if (!active) return;
        setCounts({
          notes: notes.length,
          questions: questions.length,
          pending: tasks.filter((t) => !t.done).length,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="grid">
      <div className="card">
        <div className="stat" id="noteCount">
          {counts.notes}
        </div>
        Notes saved
      </div>
      <div className="card">
        <div className="stat" id="questionCount">
          {counts.questions}
        </div>
        Questions banked
      </div>
      <div className="card">
        <div className="stat" id="pendingCount">
          {counts.pending}
        </div>
        Sessions pending
      </div>
    </div>
  );
}
