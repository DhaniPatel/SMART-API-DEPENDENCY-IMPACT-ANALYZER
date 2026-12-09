import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const loginSchema = z.object({ email: z.string().email('Enter a valid email address.'), password: z.string().min(1, 'Enter your password.') });
const registrationSchema = loginSchema.extend({ name: z.string().trim().min(2, 'Name must contain at least 2 characters.').max(100), password: z.string().min(8, 'Password must contain at least 8 characters.').max(128) });

export function AuthPage({ mode }) {
  const isRegistration = mode === 'register';
  const { isAuthenticated, login, register } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register: registerField, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(isRegistration ? registrationSchema : loginSchema) });
  if (isAuthenticated) return <Navigate to="/" replace />;
  async function onSubmit(values) {
    setIsSubmitting(true);
    try { if (isRegistration) await register(values); else await login(values); toast.success(isRegistration ? 'Your account has been created.' : 'Welcome back.'); navigate('/'); }
    catch (error) { toast.error(error.response?.data?.message ?? 'Unable to complete authentication.'); }
    finally { setIsSubmitting(false); }
  }
  return <main className="grid min-h-screen place-items-center bg-slate-950 p-6 text-slate-100"><form className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl" onSubmit={handleSubmit(onSubmit)} noValidate><p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">Smart API Analyzer</p><h1 className="mt-3 text-3xl font-bold">{isRegistration ? 'Create your account' : 'Sign in'}</h1>{isRegistration && <Field label="Name" error={errors.name?.message} inputProps={registerField('name')} />}<Field label="Email" type="email" error={errors.email?.message} inputProps={registerField('email')} /><Field label="Password" type="password" error={errors.password?.message} inputProps={registerField('password')} /><button className="mt-6 w-full rounded-lg bg-cyan-500 px-4 py-3 font-semibold text-slate-950 disabled:opacity-60" disabled={isSubmitting} type="submit">{isSubmitting ? 'Please wait…' : isRegistration ? 'Create account' : 'Sign in'}</button><p className="mt-6 text-center text-sm text-slate-400">{isRegistration ? 'Already have an account?' : 'Need an account?'} <Link className="font-medium text-cyan-400" to={isRegistration ? '/login' : '/register'}>{isRegistration ? 'Sign in' : 'Register'}</Link></p></form></main>;
}

function Field({ label, type = 'text', error, inputProps }) {
  return <label className="mt-5 block text-sm font-medium text-slate-200">{label}<input className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-slate-100 outline-none ring-cyan-400 focus:ring-2" type={type} autoComplete={type === 'password' ? 'current-password' : undefined} {...inputProps} />{error && <span className="mt-1 block text-sm text-rose-400">{error}</span>}</label>;
}
