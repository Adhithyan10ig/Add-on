"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { readTheme, writeTheme } from "@/lib/storage";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/notes", label: "Notes" },
  { href: "/schedule", label: "Schedule" },
  { href: "/questions", label: "Question Bank" },
  { href: "/progress", label: "Progress" },
  { href: "/assistant", label: "Assistant" },
  { href: "/about", label: "About" },
  { href: "/login", label: "Login" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (readTheme() === "dark") {
      document.body.classList.add("dark");
    }
  }, []);

  function toggleTheme() {
    const isDark = document.body.classList.toggle("dark");
    writeTheme(isDark ? "dark" : "light");
  }

  return (
    <header>
      <nav>
        <Link className="logo" href="/" onClick={() => setMenuOpen(false)}>
          📚 StudySync
        </Link>
        <div>
          <button
            id="themeBtn"
            type="button"
            aria-label="Toggle dark mode"
            onClick={toggleTheme}
          >
            🌓
          </button>
          <button
            id="menuBtn"
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            ☰
          </button>
        </div>
        <ul className={`links${menuOpen ? " open" : ""}`}>
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={pathname === item.href ? "active" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
