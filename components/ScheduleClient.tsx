"use client";

import { useEffect, useState } from "react";
import type { Task } from "@/lib/storage";

export default function ScheduleClient() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [when, setWhen] = useState("");
  const [hours, setHours] = useState("1");

  useEffect(() => {
    let active = true;
    fetch("/api/tasks")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Task[]) => {
        if (active) setTasks(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject: subject.trim(),
        topic: topic.trim(),
        when,
        hours: Number(hours),
      }),
    });
    if (!res.ok) return;
    const created: Task = await res.json();
    setTasks((prev) => [...prev, created]);
    setSubject("");
    setTopic("");
    setWhen("");
    setHours("1");
  }

  async function handleToggle(t: Task) {
    const res = await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: t.id, done: !t.done }),
    });
    if (!res.ok) return;
    const updated: Task = await res.json();
    setTasks((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/tasks?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) return;
    setTasks((prev) => prev.filter((x) => x.id !== id));
  }

  const sorted = [...tasks].sort((a, b) => a.when.localeCompare(b.when));

  return (
    <>
      <h1>Study Schedule</h1>
      <p className="sub">Plan what to study and when.</p>
      <form id="taskForm" className="card" onSubmit={handleSubmit}>
        <input
          id="subject"
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
        />
        <input
          id="topic"
          placeholder="Topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          required
        />
        <label>
          Date and time{" "}
          <input
            id="when"
            type="datetime-local"
            value={when}
            onChange={(e) => setWhen(e.target.value)}
            required
          />
        </label>
        <label>
          Hours{" "}
          <input
            id="hours"
            type="number"
            min="0.5"
            max="12"
            step="0.5"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            required
          />
        </label>
        <button type="submit">Add session</button>
      </form>
      <div id="taskList" className="list">
        {!sorted.length ? (
          <p className="sub">No study sessions planned yet.</p>
        ) : (
          sorted.map((t) => {
            const late = !t.done && new Date(t.when) < new Date();
            const info = `${new Date(t.when).toLocaleString()} · ${t.hours} hr${
              late ? " · Overdue" : ""
            }`;
            return (
              <div className={t.done ? "card done" : "card"} key={t.id}>
                <h3>{t.topic}</h3>
                <span className="tag">{t.subject}</span>
                <p>{info}</p>
                <div className="row">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => handleToggle(t)}
                  >
                    {t.done ? "Undo" : "Mark done"}
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => handleDelete(t.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}
