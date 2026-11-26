"use client";

import Link from "next/link";
import { Sora } from "next/font/google";
import { useEffect, useState } from "react";

const sora = Sora({ subsets: ["latin"] });

type Theme = "light" | "dark";

const DEMO_QUESTS = ["Do 10 pushups", "Clean room", "Talk to someone"];

const STEPS = [
  {
    title: "Write your quests",
    body: "Add the habits you want to keep as daily or weekly quests.",
  },
  {
    title: "Tick them off",
    body: "Every completed quest earns XP: 10 for a daily quest, 30 for a weekly one.",
  },
  {
    title: "Level up",
    body: "Each 100 XP is a new level, with a new title to show for it.",
  },
];

// A small working copy of the real tracker, so visitors can try the loop
function DemoCard() {
  const [done, setDone] = useState([true, false, false]);

  const count = done.filter(Boolean).length;
  const xp = 150 + count * 10;
  const level = Math.floor(xp / 100) + 1;
  const xpIntoLevel = xp % 100;

  return (
    <div className="qb-card p-4 sm:p-6">
      <div className="mb-5 flex items-center gap-4 sm:mb-6">
        <div
          className="qb-badge flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl"
          aria-label={`Level ${level}`}
        >
          <span className="text-xs font-medium">Level</span>
          <span className="text-2xl font-bold tabular-nums leading-none">{level}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <p className="font-semibold">Apprentice</p>
            <p className="qb-muted text-sm tabular-nums">{xpIntoLevel} / 100 XP</p>
          </div>
          <div className="qb-track h-3 overflow-hidden rounded-full">
            <div className="qb-fill h-full rounded-full" style={{ width: `${xpIntoLevel}%` }} />
          </div>
        </div>
      </div>

      <h2 className="mb-1 font-semibold">Daily quests</h2>
      <ul>
        {DEMO_QUESTS.map((quest, i) => (
          <li key={quest} className="flex items-center gap-3">
            <input
              id={`demo-${i}`}
              type="checkbox"
              className="qb-check"
              checked={done[i]}
              onChange={() => setDone((prev) => prev.map((d, j) => (j === i ? !d : d)))}
            />
            {/* Tall label keeps the tap target thumb-sized */}
            <label
              htmlFor={`demo-${i}`}
              className={`min-w-0 flex-1 cursor-pointer py-3 ${done[i] ? "qb-muted line-through" : ""}`}
            >
              {quest}
            </label>
            <span className="qb-gold text-sm font-medium">+10 XP</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function LandingPage() {
  const [theme, setTheme] = useState<Theme>("dark");

  // Start in the theme the device prefers
  useEffect(() => {
    if (window.matchMedia("(prefers-color-scheme: light)").matches) setTheme("light");
  }, []);

  return (
    <div data-theme={theme} className={`qb min-h-dvh ${sora.className}`}>
      <div className="mx-auto max-w-5xl px-4 sm:px-5">
        <header className="flex items-center justify-between gap-2 py-4 sm:py-6">
          <span className="text-lg font-bold tracking-tight sm:text-xl">Questboard</span>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="qb-ghost min-h-11 rounded-full px-4 text-sm font-medium"
            >
              <span className="sm:hidden">{theme === "dark" ? "Light" : "Dark"}</span>
              <span className="hidden sm:inline">{theme === "dark" ? "Light mode" : "Dark mode"}</span>
            </button>
            {/* Sign up is the big button in the hero on phones, so only Log in stays in the header */}
            <Link
              href="/signup"
              className="qb-ghost hidden min-h-11 items-center rounded-full px-4 text-sm font-medium sm:inline-flex"
            >
              Create an account
            </Link>
            <Link
              href="/login"
              className="qb-btn inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium"
            >
              Log in
            </Link>
          </div>
        </header>

        <main>
          <section className="grid items-center gap-10 py-8 sm:py-16 lg:grid-cols-2 lg:py-24">
            <div>
              <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                Turn your habits into quests
              </h1>
              <p className="qb-muted mt-4 max-w-md text-lg leading-relaxed sm:mt-5">
                Questboard tracks your daily and weekly habits, pays you in XP, and levels you up
                as you keep going.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row">
                <Link
                  href="/signup"
                  className="qb-btn inline-flex min-h-12 items-center justify-center rounded-xl px-6 font-medium"
                >
                  Sign Up
                </Link>
                <a
                  href="#how-it-works"
                  className="qb-ghost inline-flex min-h-12 items-center justify-center rounded-xl px-6 font-medium"
                >
                  See how it works
                </a>
              </div>
            </div>

            <DemoCard />
          </section>

          <section id="how-it-works" className="scroll-mt-6 py-10 sm:py-16">
            <h2 className="mb-8 text-2xl font-bold tracking-tight sm:mb-10 sm:text-3xl">How it works</h2>
            <ol className="grid gap-8 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step.title} className="qb-rule pt-5">
                  <span className="qb-gold text-3xl font-bold tabular-nums">{i + 1}</span>
                  <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                  <p className="qb-muted mt-2 leading-relaxed">{step.body}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="qb-card my-10 flex flex-col items-start gap-5 p-6 sm:my-16 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight">Ready for your first quest?</h2>
            <Link
              href="/questboard"
              className="qb-btn inline-flex min-h-12 w-full items-center justify-center rounded-xl px-6 font-medium sm:w-auto"
            >
              Open Questboard
            </Link>
          </section>
        </main>
      </div>
    </div>
  );
}