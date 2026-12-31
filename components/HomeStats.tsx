"use client";

import { useEffect, useState } from "react";
import { Note, Question, readStore, Task } from "@/lib/storage";

export default function HomeStats() {
  const [counts, setCounts] = useState({
    notes: 0,
    questions: 0,
    pending: 0,
  });

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const notes = readStore<Note>("notes");
      const questions = readStore<Question>("questions");
      const tasks = readStore<Task>("tasks");
      setCounts({
        notes: notes.length,
        questions: questions.length,
        pending: tasks.filter((t) => !t.done).length,
      });
    });
    return () => cancelAnimationFrame(id);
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
