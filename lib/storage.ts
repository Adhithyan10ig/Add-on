export interface Note {
  id: string;
  title: string;
  subject: string;
  body: string;
}

export interface Task {
  id: string;
  subject: string;
  topic: string;
  when: string;
  hours: number;
  done: boolean;
}

export interface Question {
  id: string;
  subject: string;
  question: string;
  answer: string;
}

export type Theme = "light" | "dark";

export type StoreKey = "notes" | "tasks" | "questions";

export function readStore<T>(key: StoreKey): T[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("ss_" + key) || "[]") || [];
  } catch {
    return [];
  }
}

export function writeStore<T>(key: StoreKey, value: T[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("ss_" + key, JSON.stringify(value));
  } catch {
    alert("Could not save. Browser storage is full or blocked.");
  }
}

export function readTheme(): Theme {
  if (typeof window === "undefined") return "light";
  try {
    return localStorage.getItem("ss_theme") === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function writeTheme(theme: Theme): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("ss_theme", theme);
  } catch {
    // Ignore storage errors for theme preference
  }
}

export const newId = (): string =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
