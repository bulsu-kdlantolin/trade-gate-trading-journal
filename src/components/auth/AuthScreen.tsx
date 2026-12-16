import React, { FormEvent, useEffect, useState } from 'react';
import { ArrowUpRight, Database, LockKeyhole } from 'lucide-react';
import { TradeGateLogo } from '../common/TradeGateLogo';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../utils/storage';

const TRADE_KEY = 'tradegate_crypto_trades';
const STRATEGY_KEY = 'tradegate_crypto_strategies';
const ADJUSTMENTS_KEY = 'tradegate_crypto_balance_adjustments';

export const AuthScreen: React.FC = () => {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [importLocal, setImportLocal] = useState(false);
  const [hasLocalData, setHasLocalData] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    Promise.all([
      storage.get<unknown[]>(TRADE_KEY),
      storage.get<unknown[]>(STRATEGY_KEY),
      storage.get<unknown[]>(ADJUSTMENTS_KEY),
    ]).then(([trades, strategies, adjustments]) => {
      if (mounted) setHasLocalData(Boolean(trades?.length || strategies?.length || adjustments?.length));
    });
    return () => { mounted = false; };
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setIsSubmitting(true);
    if (importLocal) sessionStorage.setItem('tradegate_import_local_data', 'true');
    else sessionStorage.removeItem('tradegate_import_local_data');
    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        const signedIn = await signUp(email, password);
        if (!signedIn) setNotice('Check your email to confirm your account, then return here to sign in.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Account request failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen px-5 py-10 flex items-center justify-center bg-slate-950 text-slate-100">
      <section className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/80 p-7 shadow-2xl shadow-black/30 sm:p-9">
        <a href="/" className="inline-flex mb-8"><TradeGateLogo size="md" variant="full" showBadge /></a>
        <div className="mb-6">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-300/10 text-amber-300"><LockKeyhole size={20} /></div>
          <h1 className="text-2xl font-semibold tracking-tight">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">Your journal and strategies sync securely across your devices.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm text-slate-300">Email
            <input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-3 text-white outline-none focus:border-amber-300/60" />
          </label>
          <label className="block text-sm text-slate-300">Password
            <input required minLength={8} type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-3 text-white outline-none focus:border-amber-300/60" />
          </label>
          {hasLocalData && <label className="flex cursor-pointer gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm leading-5 text-slate-300">
            <input type="checkbox" checked={importLocal} onChange={e => setImportLocal(e.target.checked)} className="mt-1 accent-amber-300" />
            <span><span className="flex items-center gap-1.5 font-medium text-white"><Database size={14} /> Import this browser’s existing journal</span><span className="mt-1 block text-xs text-slate-400">Trades and strategies will be copied into this account when the cloud is empty.</span></span>
          </label>}
          {error && <p role="alert" className="rounded-lg bg-rose-400/10 p-3 text-sm text-rose-300">{error}</p>}
          {notice && <p role="status" className="rounded-lg bg-emerald-400/10 p-3 text-sm text-emerald-300">{notice}</p>}
          <button disabled={isSubmitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-300 px-4 py-3 font-semibold text-slate-950 transition hover:bg-amber-200 disabled:cursor-wait disabled:opacity-60">
            {isSubmitting ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'} <ArrowUpRight size={17} />
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">{mode === 'signup' ? 'Already have an account?' : 'New to TradeGate?'}{' '}
          <button onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setError(''); setNotice(''); }} className="font-medium text-amber-300 hover:text-amber-200">{mode === 'signup' ? 'Sign in' : 'Create an account'}</button>
        </p>
        <p className="mt-6 text-center text-[11px] leading-5 text-slate-500">Your account can access only its own records. Keep exporting backups from Settings for an extra copy.</p>
      </section>
    </main>
  );
};
