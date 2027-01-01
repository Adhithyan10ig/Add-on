"use client";

import { useState } from "react";
import type { Task } from "@/lib/storage";

const STOP = new Set(
  "the a an and or of to in is are was were be been for on with as by at it its this that these those from which can will has have had not but they their into also such than then".split(
    " "
  )
);

const sentences = (text: string) =>
  (text.match(/[^.!?\n]+[.!?]?/g) || [])
    .map((s) => s.trim())
    .filter((s) => s.split(" ").length > 4);

const words = (text: string) =>
  (text.toLowerCase().match(/[a-z]{4,}/g) || []).filter((w) => !STOP.has(w));

function keywords(text: string): Map<string, number> {
  const count = new Map<string, number>();
  words(text).forEach((w) => count.set(w, (count.get(w) || 0) + 1));
  return count;
}

interface AssistantOutput {
  title: string;
  lines: string[];
  answers?: string[];
}

export default function AssistantClient() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState<AssistantOutput | null>(null);
  const [showAnswers, setShowAnswers] = useState(false);

  function getText(): string | null {
    const text = input.trim();
    if (sentences(text).length < 2) {
      setShowAnswers(false);
      setOutput({
        title: "Need more text",
        lines: ["Paste at least two full sentences from your notes."],
      });
      return null;
    }
    return text;
  }

  function handleSummary() {
    const text = getText();
    if (!text) return;
    const freq = keywords(text);
    const all = sentences(text);
    const score = (s: string) =>
      words(s).reduce((sum, w) => sum + (freq.get(w) || 0), 0) /
      (words(s).length || 1);
    const top = [...all]
      .sort((a, b) => score(b) - score(a))
      .slice(0, Math.max(2, Math.ceil(all.length / 3)));
    setShowAnswers(false);
    setOutput({
      title: "Summary",
      lines: all.filter((s) => top.includes(s)).map((s) => "• " + s),
    });
  }

  function handleQuiz() {
    const text = getText();
    if (!text) return;
    const freq = keywords(text);
    const answers: string[] = [];
    const used = new Set<string>();
    const lines: string[] = [];
    sentences(text).forEach((s) => {
      if (lines.length >= 5) return;
      const key = words(s)
        .filter((w) => !used.has(w))
        .sort(
          (a, b) => (freq.get(b) || 0) - (freq.get(a) || 0) || b.length - a.length
        )[0];
      if (!key) return;
      used.add(key);
      answers.push(key);
      lines.push(
        `${lines.length + 1}. ${s.replace(new RegExp(`\\b${key}\\b`, "gi"), "_____")}`
      );
    });
    setShowAnswers(false);
    setOutput({
      title: "Fill in the blanks",
      lines,
      answers,
    });
  }

  async function handlePlan() {
    const res = await fetch("/api/tasks");
    const allTasks: Task[] = res.ok ? await res.json() : [];
    const pending = allTasks
      .filter((t) => !t.done)
      .sort((a, b) => a.when.localeCompare(b.when))
      .slice(0, 3);
    setShowAnswers(false);
    setOutput({
      title: "What to study next",
      lines: pending.length
        ? pending.map((t, i) => `${i + 1}. ${t.subject}: ${t.topic} (${t.hours} hr)`)
        : ["Nothing is pending. Add sessions on the Schedule page."],
    });
  }

  return (
    <>
      <h1>Study Assistant</h1>
      <p className="sub">
        Paste notes to get a summary or a quiz. It works offline using text
        rules.
      </p>
      <div className="card">
        <textarea
          id="input"
          placeholder="Paste your notes here..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <div className="row">
          <button id="summaryBtn" type="button" onClick={handleSummary}>
            Summarise
          </button>
          <button id="quizBtn" type="button" onClick={handleQuiz}>
            Make a quiz
          </button>
          <button
            id="planBtn"
            type="button"
            className="secondary"
            onClick={handlePlan}
          >
            What should I study next?
          </button>
        </div>
      </div>
      <div id="output" className="list">
        {output && (
          <div className="card">
            <h3>{output.title}</h3>
            {output.lines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
            {output.answers && (
              <>
                <button
                  type="button"
                  className="secondary"
                  style={{ marginTop: "10px" }}
                  onClick={() => setShowAnswers((prev) => !prev)}
                >
                  Show answers
                </button>
                <p hidden={!showAnswers}>
                  Answers:{" "}
                  {output.answers.map((a, i) => `${i + 1}. ${a}`).join(", ")}
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
