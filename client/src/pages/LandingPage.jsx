import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function LandingPage() {
  const { isAuthenticated, user, logout } = useAuth();
  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 p-6 text-slate-100">
      <section className="max-w-2xl text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">Phase 1</p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Smart API Dependency Impact Analyzer</h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">The application foundation is ready for the first domain module.</p>
        {isAuthenticated ? (
          <div className="mt-8 space-y-3">
            <p className="text-slate-300">Signed in as {user.name}.</p>
            <button className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950" onClick={() => void logout()}>Sign out</button>
          </div>
        ) : (
          <div className="mt-8 flex justify-center gap-4">
            <Link className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950" to="/login">Sign in</Link>
            <Link className="rounded-lg border border-slate-700 px-4 py-2 font-semibold" to="/register">Create account</Link>
          </div>
        )}
      </section>
    </main>
  );
}
