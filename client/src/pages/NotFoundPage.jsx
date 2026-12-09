import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 p-6 text-center text-slate-100">
      <section>
        <h1 className="text-3xl font-bold">Page not found</h1>
        <Link className="mt-4 inline-block text-cyan-400 hover:text-cyan-300" to="/">Return home</Link>
      </section>
    </main>
  );
}
