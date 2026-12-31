import Link from "next/link";
import HomeStats from "@/components/HomeStats";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Study smarter with StudySync</h1>
        <p>
          Keep your notes, plan study time, practise questions and track
          progress in one place.
        </p>
        <Link className="btn" href="/schedule">
          Plan my study
        </Link>
      </section>

      <HomeStats />

      <h2>Features</h2>
      <div className="grid">
        <Link className="card" href="/notes">
          <h3>📝 Notes Sharing</h3>
          <p>Write, search, export and import notes.</p>
        </Link>
        <Link className="card" href="/schedule">
          <h3>📅 Study Schedule</h3>
          <p>Plan sessions and mark them done.</p>
        </Link>
        <Link className="card" href="/questions">
          <h3>❓ Question Bank</h3>
          <p>Save questions and test yourself.</p>
        </Link>
        <Link className="card" href="/progress">
          <h3>📈 Progress</h3>
          <p>See completion for each subject.</p>
        </Link>
        <Link className="card" href="/assistant">
          <h3>🤖 Study Assistant</h3>
          <p>Summaries and quick quizzes from your text.</p>
        </Link>
      </div>
    </>
  );
}
