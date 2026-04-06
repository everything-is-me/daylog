import Link from "next/link";

export const metadata = {
  title: "DayLog | Daily planning made simple",
  description:
    "Plan your day, build habits, and manage tasks with DayLog — a modern daily planner for focus and momentum.",
};

export default function Home() {
  return (
    <main className="min-h-screen bg-stone-950 text-white">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-12 sm:px-8 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <section className="max-w-2xl">
            <p className="text-sm uppercase tracking-[0.32em] text-cyan-300">
              DayLog
            </p>
            <h1 className="mt-6 text-5xl font-semibold tracking-tight text-white sm:text-6xl">
              Bring your habits, goals, and tasks into one calm daily flow.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-stone-300 sm:text-lg">
              Get organized with a single workspace designed for consistent progress. Stay focused,
              complete more, and discover what makes each day meaningful.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex w-full items-center justify-center rounded-none bg-cyan-500 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 sm:w-auto"
              >
                Create account
              </Link>
              <Link
                href="/login"
                className="inline-flex w-full items-center justify-center rounded-none border border-stone-600 bg-transparent px-5 py-3 text-sm font-semibold text-stone-100 transition hover:border-stone-400 hover:text-white sm:w-auto"
              >
                Log in
              </Link>
            </div>
          </section>

          <section className="rounded-none border border-stone-800 bg-stone-900/90 p-8 shadow-lg shadow-black/20">
            <div className="space-y-6">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">What you can do</p>
                <h2 className="mt-4 text-2xl font-semibold text-white">
                  A clearer day starts with better habits.
                </h2>
              </div>

              <div className="grid gap-4">
                <div className="rounded-none border border-stone-800 bg-stone-950/80 p-5">
                  <p className="text-sm font-semibold text-white">Track habits</p>
                  <p className="mt-2 text-sm leading-6 text-stone-400">
                    Build consistency with daily check-ins and habit streaks.
                  </p>
                </div>

                <div className="rounded-none border border-stone-800 bg-stone-950/80 p-5">
                  <p className="text-sm font-semibold text-white">Plan tasks</p>
                  <p className="mt-2 text-sm leading-6 text-stone-400">
                    Keep your most important work visible and move through it with confidence.
                  </p>
                </div>

                <div className="rounded-none border border-stone-800 bg-stone-950/80 p-5">
                  <p className="text-sm font-semibold text-white">Measure goals</p>
                  <p className="mt-2 text-sm leading-6 text-stone-400">
                    Watch long-term progress unfold without losing sight of today.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
