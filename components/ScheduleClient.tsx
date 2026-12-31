"use client";

import { useEffect, useState } from "react";
import { newId, readStore, Task, writeStore } from "@/lib/storage";

export default function ScheduleClient() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [when, setWhen] = useState("");
  const [hours, setHours] = useState("1");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setTasks(readStore<Task>("tasks"));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  function persist(next: Task[]) {
    setTasks(next);
    writeStore("tasks", next);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Task[] = [
      ...tasks,
      {
        id: newId(),
        subject: subject.trim(),
        topic: topic.trim(),
        when,
        hours: Number(hours),
        done: false,
      },
    ];
    persist(next);
    setSubject("");
    setTopic("");
    setWhen("");
    setHours("1");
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
                    onClick={() =>
                      persist(
                        tasks.map((x) =>
                          x.id === t.id ? { ...x, done: !x.done } : x
                        )
                      )
                    }
                  >
                    {t.done ? "Undo" : "Mark done"}
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => persist(tasks.filter((x) => x.id !== t.id))}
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
