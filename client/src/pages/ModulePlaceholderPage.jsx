export function ModulePlaceholderPage({ title, description }) {
  return (
    <section className="mx-auto max-w-5xl">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">Phase 1</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <div className="mt-6 rounded-xl border border-dashed border-slate-700 bg-slate-900/60 p-6 text-slate-300"><p>{description}</p></div>
    </section>
  );
}
