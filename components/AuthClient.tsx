"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function AuthClient() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (mode === "signup") {
        const res = await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        if (res.error) {
          setError(res.error.message || "Could not create account.");
          return;
        }
      } else {
        const res = await authClient.signIn.email({
          email: email.trim(),
          password,
        });
        if (res.error) {
          setError(res.error.message || "Invalid email or password.");
          return;
        }
      }
      router.push("/");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignOut() {
    setSubmitting(true);
    try {
      await authClient.signOut();
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  if (isPending) {
    return (
      <>
        <h1>Account</h1>
        <div className="card">
          <p className="sub" style={{ marginBottom: 0 }}>
            Checking session...
          </p>
        </div>
      </>
    );
  }

  if (session?.user) {
    return (
      <>
        <h1>Account</h1>
        <p className="sub">You are signed in to StudySync.</p>
        <div className="card">
          <h3>{session.user.name}</h3>
          <p className="sub">{session.user.email}</p>
          <button
            type="button"
            className="danger"
            disabled={submitting}
            onClick={handleSignOut}
          >
            {submitting ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <h1>{mode === "signin" ? "Sign in" : "Create account"}</h1>
      <p className="sub">
        {mode === "signin"
          ? "Sign in with your email and password."
          : "Create a StudySync account backed by Neon."}
      </p>
      <form className="card" onSubmit={handleSubmit}>
        {mode === "signup" && (
          <input
            id="authName"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}
        <input
          id="authEmail"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          id="authPassword"
          type="password"
          placeholder="Password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && (
          <p style={{ color: "var(--danger)", fontSize: "0.9rem" }}>{error}</p>
        )}
        <button type="submit" disabled={submitting}>
          {submitting
            ? mode === "signin"
              ? "Signing in..."
              : "Creating account..."
            : mode === "signin"
              ? "Sign in"
              : "Create account"}
        </button>
        <div className="row">
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setError("");
              setMode((m) => (m === "signin" ? "signup" : "signin"));
            }}
          >
            {mode === "signin"
              ? "Need an account? Sign up"
              : "Already have an account? Sign in"}
          </button>
        </div>
      </form>
    </>
  );
}
