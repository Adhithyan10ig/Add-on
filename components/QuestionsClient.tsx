"use client";

import { useEffect, useState } from "react";
import { newId, Question, readStore, writeStore } from "@/lib/storage";

export default function QuestionsClient() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [subject, setSubject] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [filter, setFilter] = useState("");
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setQuestions(readStore<Question>("questions"));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  function persist(next: Question[]) {
    setQuestions(next);
    writeStore("questions", next);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Question[] = [
      {
        id: newId(),
        subject: subject.trim(),
        question: question.trim(),
        answer: answer.trim(),
      },
      ...questions,
    ];
    persist(next);
    setSubject("");
    setQuestion("");
    setAnswer("");
  }

  const subjects = [...new Set(questions.map((q) => q.subject))];
  const activeFilter = subjects.includes(filter) ? filter : "";
  const shown = questions.filter(
    (q) => !activeFilter || q.subject === activeFilter
  );

  return (
    <>
      <h1>Question Bank</h1>
      <p className="sub">Save important questions and revise them.</p>
      <form id="questionForm" className="card" onSubmit={handleSubmit}>
        <input
          id="subject"
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
        />
        <input
          id="question"
          placeholder="Question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          required
        />
        <textarea
          id="answer"
          placeholder="Answer"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          required
        />
        <button type="submit">Add question</button>
      </form>
      <div className="row">
        <select
          id="filter"
          aria-label="Filter by subject"
          value={activeFilter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All subjects</option>
          {subjects.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div id="questionList" className="list">
        {!shown.length ? (
          <p className="sub">No questions yet.</p>
        ) : (
          shown.map((q) => (
            <div className="card" key={q.id}>
              <h3>{q.question}</h3>
              <span className="tag">{q.subject}</span>
              <p className="pre" hidden={!revealed[q.id]}>
                {q.answer}
              </p>
              <div className="row">
                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    setRevealed((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                  }
                >
                  Show / hide answer
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={() =>
                    persist(questions.filter((x) => x.id !== q.id))
                  }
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
