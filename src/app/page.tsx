import PersonSummary from './components/PersonSummary';

export default function Page() {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <div aria-hidden className="glow-field" />
      <div aria-hidden className="grid-field" />
      <div aria-hidden className="scanlines" />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 sm:px-8">
        <header className="flex items-center justify-between gap-4 border-b border-line/80 py-5">
          <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.18em]">
            <span
              aria-hidden
              className="grid h-7 w-7 place-items-center border border-acid/40 bg-acid/10 text-sm text-acid"
            >
              Σ
            </span>
            <span className="text-[13px] font-semibold tracking-[0.14em] text-fg">
              SUMO
            </span>
            <span className="hidden text-dim sm:inline">
              / NAME INTELLIGENCE
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-muted">
            <span aria-hidden className="status-dot" />
            SYSTEM ONLINE
          </div>
        </header>

        <main className="flex-1 py-12 sm:py-16">
          <section className="mb-10 sm:mb-14">
            <p className="mb-4 font-mono text-[10px] tracking-[0.26em] text-acid">
              {'// PERSON INTELLIGENCE ENGINE'}
            </p>
            <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl md:text-6xl">
              Resolve a name.
              <br />
              <span className="text-acid">Get the story.</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Enter any person&apos;s name and SUMO will search the public web,
              then stream a concise, source-grounded profile back to you.
            </p>
          </section>

          <PersonSummary />
        </main>

        <footer className="flex flex-col gap-4 border-t border-line/80 py-6 font-mono text-[10px] leading-relaxed tracking-[0.12em] text-dim sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md">
            SUMMARIES ARE GENERATED FROM PUBLIC SOURCES. VERIFY IMPORTANT FACTS.
          </p>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/devieffe/sumo-fe"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-acid"
            >
              SOURCE ↗
            </a>
            <span aria-hidden className="h-3 w-px bg-line-strong" />
            <span>BUILT WITH NEXT.JS</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
