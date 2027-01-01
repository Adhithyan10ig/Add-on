"use client";

import { useEffect, useState } from "react";
import type { Task } from "@/lib/storage";

export default function ProgressClient() {
  const [tasks, setTasks] = useState<Task[]>([]);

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

  const done = tasks.filter((t) => t.done);
  const percent = tasks.length
    ? Math.round((done.length / tasks.length) * 100)
    : 0;
  const hoursDone = done.reduce((sum, t) => sum + t.hours, 0);
  const subjects = [...new Set(tasks.map((t) => t.subject))];

  return (
    <>
      <h1>Progress Tracker</h1>
      <p className="sub">Based on the sessions in your schedule.</p>
      <div className="grid">
        <div className="card">
          <div className="stat" id="percent">
            {percent}%
          </div>
          Completed
        </div>
        <div className="card">
          <div className="stat" id="doneCount">
            {done.length} / {tasks.length}
          </div>
          Sessions done
        </div>
        <div className="card">
          <div className="stat" id="hoursDone">
            {hoursDone}
          </div>
          Hours studied
        </div>
      </div>
      <h2>By subject</h2>
      <div id="subjectBars" className="card">
        {!tasks.length ? (
          <p className="sub">
            Add sessions on the Schedule page to see progress here.
          </p>
        ) : (
          subjects.map((subject) => {
            const all = tasks.filter((t) => t.subject === subject);
            const value = Math.round(
              (all.filter((t) => t.done).length / all.length) * 100
            );
            return (
              <div key={subject}>
                <p>
                  {subject}: {value}%
                </p>
                <div className="bar">
                  <span style={{ width: `${value}%` }} />
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}
