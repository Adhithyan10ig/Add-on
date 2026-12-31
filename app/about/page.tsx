import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <>
      <h1>About StudySync</h1>
      <p className="sub">A simple productivity platform built for students.</p>
      <div className="card">
        <h3>The problem</h3>
        <p>
          Students keep notes, timetables and practice questions in different
          places, so it is hard to see what is left to study.
        </p>
      </div>
      <h2>Our solution</h2>
      <div className="grid">
        <div className="card">
          <h3>One place</h3>
          <p>Notes, schedule, questions and progress together.</p>
        </div>
        <div className="card">
          <h3>Private</h3>
          <p>Your data stays in your own browser. No account needed.</p>
        </div>
        <div className="card">
          <h3>Lightweight</h3>
          <p>Built with Next.js, React and TypeScript.</p>
        </div>
      </div>
      <h2>Future scope</h2>
      <div className="card">
        <p>
          User login, a shared cloud database for notes, reminders and a real AI
          model for answering doubts.
        </p>
      </div>
    </>
  );
}
