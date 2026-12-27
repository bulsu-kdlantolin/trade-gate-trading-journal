import React, { FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Loader2,
  Mail,
} from 'lucide-react';
import { TradeGateLogo } from '../common/TradeGateLogo';
import { useAuth } from '../../context/AuthContext';
import {
  playDangerAction,
  playMicroTick,
  playSuccessChime,
  playTabSwitch,
} from '../../utils/audioTelemetry';
import './auth.css';

type AuthMode = 'signin' | 'signup' | 'forgot' | 'reset';

function getAuthErrorMessage(error: unknown): string {
  const authError = error as { message?: unknown; code?: unknown } | null;
  const message = typeof authError?.message === 'string' ? authError.message.toLowerCase() : '';
  const code = typeof authError?.code === 'string' ? authError.code.toLowerCase() : '';
  const details = `${code} ${message}`;

  if (/invalid_credentials|invalid login credentials|invalid password/.test(details)) {
    return 'Email or password is incorrect. Check both and try again, or reset your password.';
  }
  if (/user_already_exists|already registered|already been registered|email.*already/.test(details)) {
    return 'An account with this email already exists. Sign in or reset your password.';
  }
  if (/email_not_confirmed|email not confirmed/.test(details)) {
    return 'Confirm your email from the link in your inbox before signing in.';
  }
  if (/weak_password|password.*(short|characters|weak)|minimum.*password/.test(details)) {
    return 'Choose a password with at least 8 characters and try again.';
  }
  if (/rate.?limit|too many requests|over_email_send_rate_limit/.test(details)) {
    return 'Too many attempts. Wait a few minutes, then try again.';
  }
  if (/failed to fetch|network|timeout|load failed|fetch failed/.test(details)) {
    return 'We could not reach the account service. Check your connection and try again.';
  }
  return 'We could not complete that request. Please check your details and try again.';
}

function getPasswordStrength(password: string): number {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d|[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(score, 4);
}

interface AuthScreenProps {
  isPasswordRecovery?: boolean;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ isPasswordRecovery = false }) => {
  const { signIn, signUp, resetPassword, updatePassword } = useAuth();
  const [mode, setMode] = useState<AuthMode>(isPasswordRecovery ? 'reset' : 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const focusAfterModeSwitch = useRef(false);
  const passwordStrength = getPasswordStrength(password);

  useEffect(() => {
    if (isPasswordRecovery) setMode('reset');
  }, [isPasswordRecovery]);

  useEffect(() => {
    if (!focusAfterModeSwitch.current) return;
    focusAfterModeSwitch.current = false;
    const fieldId = mode === 'reset' ? 'auth-password' : 'auth-email';
    document.getElementById(fieldId)?.focus({ preventScroll: true });
  }, [mode]);

  const switchMode = (nextMode: AuthMode) => {
    playTabSwitch();
    focusAfterModeSwitch.current = true;
    setMode(nextMode);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setError('');
    setNotice('');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');

    if (mode === 'reset' && password !== confirmPassword) {
      playDangerAction();
      setError('Those passwords do not match. Check both fields and try again.');
      return;
    }

    playMicroTick();
    setIsSubmitting(true);
    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else if (mode === 'signup') {
        const signedIn = await signUp(email, password);
        if (!signedIn) setNotice('Check your inbox to confirm your account, then return here to sign in.');
      } else if (mode === 'forgot') {
        await resetPassword(email);
        setNotice('If an account exists for that email, a password reset link is on its way.');
      } else {
        await updatePassword(password);
      }
      playSuccessChime();
    } catch (err) {
      playDangerAction();
      setError(getAuthErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const heading = mode === 'signup'
    ? 'Create your account'
    : mode === 'signin'
      ? 'Welcome back'
      : mode === 'forgot'
        ? 'Recover your account'
        : 'Set a new password';
  const description = mode === 'signup'
    ? 'Your journal, strategies, and records. Ready wherever you are.'
    : mode === 'signin'
      ? 'Sign in to return to your trading workspace.'
      : mode === 'forgot'
        ? 'We’ll send a secure reset link to your account email.'
        : 'Choose a new password to secure your TradeGate account.';
  const submitLabel = mode === 'signin'
    ? 'Sign in'
    : mode === 'signup'
      ? 'Create account'
      : mode === 'forgot'
        ? 'Send reset link'
        : 'Update password';
  const submittingLabel = mode === 'signin'
    ? 'Signing in…'
    : mode === 'signup'
      ? 'Creating your account…'
      : mode === 'forgot'
        ? 'Sending reset link…'
        : 'Updating password…';
  const passwordStrengthLabel = !password
    ? 'No password entered'
    : passwordStrength < 2
      ? 'Weak'
      : passwordStrength < 3
        ? 'Fair'
        : passwordStrength < 4
          ? 'Good'
          : 'Strong';

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <a className="auth-back-link" href="/" onClick={playMicroTick}>
          <ArrowLeft size={14} strokeWidth={1.8} />
          <span>Back to home</span>
        </a>

        <section className="auth-card" aria-labelledby="auth-title">
          <div className="auth-topline">
            <TradeGateLogo size="lg" variant="full" showBadge />
          </div>

          <div className="auth-heading-block" key={mode}>
            <h1 id="auth-title">{heading}</h1>
            <p>{description}</p>
          </div>

          <form className="auth-form auth-view" key={`form-${mode}`} onSubmit={handleSubmit}>
            {(mode === 'signin' || mode === 'signup' || mode === 'forgot') && (
              <label className="auth-field" htmlFor="auth-email">
                <span className="auth-label">Email address</span>
                <span className="auth-input-wrap">
                  <Mail className="auth-field-icon" size={17} strokeWidth={1.7} aria-hidden="true" />
                  <input
                    id="auth-email"
                    required
                    type="email"
                    autoComplete="email"
                    placeholder="you@domain.com"
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                  />
                </span>
              </label>
            )}

            {(mode === 'signin' || mode === 'signup' || mode === 'reset') && (
              <div className="auth-field">
                <span className="auth-label-row">
                  <label className="auth-label" htmlFor="auth-password">{mode === 'reset' ? 'New password' : 'Password'}</label>
                </span>
                <span className="auth-input-wrap">
                  <Lock className="auth-field-icon" size={17} strokeWidth={1.7} aria-hidden="true" />
                  <input
                    id="auth-password"
                    required
                    minLength={8}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                  />
                  <button className="auth-password-toggle" type="button" onClick={() => { playMicroTick(); setShowPassword(value => !value); }} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </span>
                {mode === 'signin' && <button className="auth-inline-link" type="button" onClick={() => switchMode('forgot')}>Forgot password?</button>}
                {(mode === 'signup' || mode === 'reset') && (
                  <span className="auth-password-guidance">
                    <span
                      className="auth-strength"
                      role="meter"
                      aria-label="Password strength"
                      aria-valuemin={0}
                      aria-valuemax={4}
                      aria-valuenow={passwordStrength}
                      aria-valuetext={passwordStrengthLabel}
                    >
                      {[0, 1, 2, 3].map(index => <i key={index} aria-hidden="true" className={index < passwordStrength ? `is-active strength-${passwordStrength}` : ''} />)}
                    </span>
                    <span role="status" aria-live="polite" aria-atomic="true">
                      {!password || password.length < 8
                        ? 'Use at least 8 characters'
                        : passwordStrength < 2
                          ? 'Minimum met — add more variety'
                          : passwordStrength < 4
                            ? 'Good start — add more variety'
                            : 'Strong password'}
                    </span>
                  </span>
                )}
              </div>
            )}

            {mode === 'reset' && (
              <label className="auth-field" htmlFor="auth-confirm-password">
                <span className="auth-label">Confirm new password</span>
                <span className="auth-input-wrap">
                  <Lock className="auth-field-icon" size={17} strokeWidth={1.7} aria-hidden="true" />
                  <input
                    id="auth-confirm-password"
                    required
                    minLength={8}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={event => setConfirmPassword(event.target.value)}
                  />
                </span>
              </label>
            )}

            {error && <p className="auth-message auth-message-error" role="alert"><AlertCircle size={15} /> {error}</p>}
            {notice && <p className="auth-message auth-message-success" role="status"><Check size={15} /> {notice}</p>}

            <button className="auth-submit" type="submit" disabled={isSubmitting} aria-busy={isSubmitting} aria-label={submitLabel}>
              {isSubmitting
                ? <Loader2 className="auth-spinner" size={17} aria-hidden="true" />
                : <span>{submitLabel}</span>}
              {!isSubmitting && <ArrowUpRight size={17} strokeWidth={1.8} />}
            </button>
            {isSubmitting && <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">{submittingLabel}</span>}
          </form>

          <div className="auth-switch-row">
            {mode === 'signup' && <>Already have an account? <button onClick={() => switchMode('signin')}>Sign in</button></>}
            {mode === 'signin' && <>New to TradeGate? <button onClick={() => switchMode('signup')}>Create an account</button></>}
            {(mode === 'forgot' || mode === 'reset') && <button className="auth-back-signin" onClick={() => switchMode('signin')}><ArrowLeft size={14} /> Back to sign in</button>}
          </div>

        </section>
      </div>
    </main>
  );
};
