"use client";

import { Chart as ChartJS, ArcElement, Tooltip } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import { Sora } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

ChartJS.register(ArcElement, Tooltip);

const sora = Sora({ subsets: ["latin"] });

type Quest = {
  id: string;
  objective: string;
  done: boolean;
  category: "daily" | "weekly";
};
type Theme = "light" | "dark";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : "The request failed.";
    throw new Error(message);
  }
  return payload as T;
}

const XP_PER_LEVEL = 100;
const DAILY_XP = 10;
const WEEKLY_XP = 30;
const TITLES = ["Newcomer", "Apprentice", "Adventurer", "Knight", "Champion", "Legend"];

const RING_COLORS: Record<Theme, { done: string; track: string }> = {
  light: { done: "#0FA597", track: "#E6E8F3" },
  dark: { done: "#3DD6C0", track: "#262A47" },
};

function ProgressRing({ quests, theme }: { quests: Quest[]; theme: Theme }) {
  const total = quests.length;
  const done = quests.filter((q) => q.done).length;
  const cleared = total > 0 && done === total;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const colors = RING_COLORS[theme];

  const data = {
    labels: ["Done", "Left"],
    datasets: [
      {
        data: total === 0 ? [0, 1] : [done, total - done],
        backgroundColor: [colors.done, colors.track],
        borderWidth: 0,
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "74%",
    plugins: { legend: { display: false } },
  };

  return (
    // Centered above the list on phones, beside it on wider screens
    <div className="relative h-36 w-36 shrink-0 self-center sm:self-start">
      <Doughnut data={data} options={options} />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        {cleared ? (
          <span className="qb-gold text-lg font-semibold">Cleared</span>
        ) : (
          <>
            <span className="text-3xl font-semibold tabular-nums">{percent}%</span>
            <span className="qb-muted text-sm tabular-nums">
              {done} of {total}
            </span>
          </>
        )}
      </div>
    </div>
  );
}

function QuestSection({
  title,
  reward,
  quests,
  onAdd,
  onToggle,
  onRemove,
  disabled,
  theme,
}: {
  title: string;
  reward: number;
  quests: Quest[];
  onAdd: (objective: string) => Promise<boolean>;
  onToggle: (id: string, done: boolean) => Promise<boolean>;
  onRemove: (id: string) => Promise<boolean>;
  disabled: boolean;
  theme: Theme;
}) {
  const [draft, setDraft] = useState("");
  const [pops, setPops] = useState<number[]>([]);
  const popSequence = useRef(0);

  function addQuest() {
    const objective = draft.trim();
    if (!objective) return;
    void onAdd(objective).then((added) => {
      if (added) setDraft("");
    });
  }

  async function toggleQuest(id: string) {
    const quest = quests.find((q) => q.id === id);
    if (!quest) return;
    const updated = await onToggle(id, !quest.done);
    if (updated && !quest.done) {
      const popId = ++popSequence.current;
      setPops((p) => [...p, popId]);
      setTimeout(() => setPops((p) => p.filter((x) => x !== popId)), 900);
    }
  }

  return (
    <section className="qb-card flex flex-col gap-5 p-4 sm:flex-row sm:items-start sm:gap-6 sm:p-6">
      <ProgressRing quests={quests} theme={theme} />

      <div className="min-w-0 flex-1">
        <div className="relative mb-3 flex items-baseline justify-between sm:mb-4">
          <h2 className="text-xl font-semibold">{title}</h2>
          <span className="qb-gold text-sm font-medium">+{reward} XP each</span>
          {pops.map((p) => (
            <span
              key={p}
              aria-hidden="true"
              className="qb-pop qb-gold absolute right-0 top-0 text-lg font-bold"
            >
              +{reward} XP
            </span>
          ))}
        </div>

        {quests.length === 0 && (
          <p className="qb-muted mb-4">No quests yet. Add one to start earning XP.</p>
        )}

        <ul className="mb-4 sm:mb-5">
          {quests.map((q) => (
            <li key={q.id} className="flex items-center gap-3">
              <input
                id={`quest-${q.id}`}
                type="checkbox"
                className="qb-check"
                checked={q.done}
                disabled={disabled}
                onChange={() => void toggleQuest(q.id)}
              />
              {/* Tall label and Remove button give thumb-sized tap targets */}
              <label
                htmlFor={`quest-${q.id}`}
                className={`min-w-0 flex-1 cursor-pointer break-words py-3 ${q.done ? "qb-muted line-through" : ""}`}
              >
                {q.objective}
              </label>
              <button
                type="button"
                disabled={disabled}
                onClick={() => void onRemove(q.id)}
                aria-label={`Remove ${q.objective}`}
                className="qb-muted -mr-2 min-h-11 shrink-0 px-2 text-sm hover:underline"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>

        <div className="flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addQuest()}
            disabled={disabled}
            maxLength={200}
            enterKeyHint="done"
            placeholder="Add a quest"
            aria-label={`Add a ${title.toLowerCase()} quest`}
            className="qb-input min-w-0 flex-1 rounded-xl px-4 py-3"
          />
          <button
            type="button"
            onClick={addQuest}
            disabled={disabled}
            className="qb-btn min-h-11 shrink-0 rounded-xl px-4 font-medium disabled:opacity-60"
          >
            Add quest
          </button>
        </div>
      </div>
    </section>
  );
}

export default function QuestboardPage() {
  const router = useRouter();
  const [theme, setTheme] = useState<Theme>("dark");
  const [dailyQuests, setDailyQuests] = useState<Quest[]>([]);
  const [weeklyQuests, setWeeklyQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    void request<{ quests: Quest[] }>("/api/quests", { signal: controller.signal })
      .then(({ quests }) => {
        setDailyQuests(quests.filter((quest) => quest.category === "daily"));
        setWeeklyQuests(quests.filter((quest) => quest.category === "weekly"));
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Unable to load your quests.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-color-scheme: light)").matches) setTheme("light");
  }, []);

  const xp =
    dailyQuests.filter((q) => q.done).length * DAILY_XP +
    weeklyQuests.filter((q) => q.done).length * WEEKLY_XP;
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const xpIntoLevel = xp % XP_PER_LEVEL;
  const title = TITLES[Math.min(level - 1, TITLES.length - 1)];

  async function addQuest(category: "daily" | "weekly", objective: string) {
    try {
      const { quest } = await request<{ quest: Quest }>("/api/quests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objective, category }),
      });
      if (category === "daily") setDailyQuests((previous) => [...previous, quest]);
      else setWeeklyQuests((previous) => [...previous, quest]);
      setError("");
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to add the quest.");
      return false;
    }
  }

  async function toggleQuest(id: string, done: boolean) {
    try {
      await request<{ quest: Quest }>("/api/quests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, done }),
      });
      setDailyQuests((previous) => previous.map((quest) => quest.id === id ? { ...quest, done } : quest));
      setWeeklyQuests((previous) => previous.map((quest) => quest.id === id ? { ...quest, done } : quest));
      setError("");
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update the quest.");
      return false;
    }
  }

  async function removeQuest(id: string) {
    try {
      await request<{ id: string }>("/api/quests", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setDailyQuests((previous) => previous.filter((quest) => quest.id !== id));
      setWeeklyQuests((previous) => previous.filter((quest) => quest.id !== id));
      setError("");
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to remove the quest.");
      return false;
    }
  }

  async function signOut() {
    try {
      const { error: signOutError } = await authClient.signOut();
      if (signOutError) {
        setError(signOutError.message || "Unable to log out.");
        return;
      }
      router.replace("/login");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to log out.");
    }
  }

  return (
    <div data-theme={theme} className={`qb min-h-dvh ${sora.className}`}>
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-6 sm:space-y-6 sm:px-5 sm:py-10">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Questboard</h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="qb-ghost min-h-11 rounded-full px-4 text-sm font-medium"
            >
              <span className="sm:hidden">{theme === "dark" ? "Light" : "Dark"}</span>
              <span className="hidden sm:inline">{theme === "dark" ? "Light mode" : "Dark mode"}</span>
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="qb-ghost min-h-11 rounded-full px-4 text-sm font-medium"
            >
              Log out
            </button>
          </div>
        </header>

        {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
        {loading && <p className="qb-muted">Loading your quests...</p>}

        <section className="qb-card flex items-center gap-4 p-4 sm:gap-5 sm:p-6">
          <div
            className="qb-badge flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl sm:h-20 sm:w-20"
            aria-label={`Level ${level}`}
          >
            <span className="text-xs font-medium">Level</span>
            <span className="text-2xl font-bold tabular-nums leading-none sm:text-3xl">{level}</span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <p className="text-lg font-semibold">{title}</p>
              <p className="qb-muted text-sm tabular-nums">
                {xpIntoLevel} / {XP_PER_LEVEL} XP
              </p>
            </div>
            <div
              className="qb-track h-3 overflow-hidden rounded-full"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={XP_PER_LEVEL}
              aria-valuenow={xpIntoLevel}
              aria-label="XP to next level"
            >
              <div className="qb-fill h-full rounded-full" style={{ width: `${xpIntoLevel}%` }} />
            </div>
            <p className="qb-muted mt-2 text-sm">
              {XP_PER_LEVEL - xpIntoLevel} XP to level {level + 1}
            </p>
          </div>
        </section>

        <QuestSection
          title="Daily quests"
          reward={DAILY_XP}
          quests={dailyQuests}
          onAdd={(objective) => addQuest("daily", objective)}
          onToggle={toggleQuest}
          onRemove={removeQuest}
          disabled={loading}
          theme={theme}
        />
        <QuestSection
          title="Weekly quests"
          reward={WEEKLY_XP}
          quests={weeklyQuests}
          onAdd={(objective) => addQuest("weekly", objective)}
          onToggle={toggleQuest}
          onRemove={removeQuest}
          disabled={loading}
          theme={theme}
        />
      </main>
    </div>
  );
}