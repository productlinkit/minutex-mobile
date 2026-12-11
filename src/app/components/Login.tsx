import React, { useRef, useState } from 'react';
import { AlertCircle, WifiOff } from 'lucide-react';
import { Icons } from './Icons';
import { toast } from 'sonner';
import logo from '../../assets/logo-light.png';
import { LegalModal } from './LegalModal';
import { LegalDocId } from './legalContent';
import { AuthField } from './AuthField';
import loginBg from '../../assets/bg-login.jpg';

interface LoginProps {
  onLogin: () => void;
}

type ViewState = 'login' | 'register' | 'forgot-password' | 'reset-sent';
type FieldName = 'name' | 'email' | 'password';
type FieldErrors = Partial<Record<FieldName, string>>;
type FormError = { kind: 'credentials' | 'network'; message: string } | null;

// Demo account: the pre-filled values sign in with one tap.
const DEMO_EMAIL = 'alex@minutex.ai';
const DEMO_PASSWORD = 'password';
const MIN_PASSWORD_LENGTH = 8;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'Enter your email address.';
  if (!EMAIL_RE.test(v)) return 'Enter a valid email address, like name@company.com.';
  return undefined;
}

const primaryButton =
  'w-full flex justify-center items-center h-12 px-4 rounded-xl shadow-lg shadow-[#0061FF]/15 text-base font-bold text-white bg-[#0061FF] hover:bg-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0061FF] transition-all disabled:opacity-70 disabled:cursor-not-allowed';
const socialButton =
  'w-full flex justify-center items-center h-12 px-4 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-300 transition-all disabled:opacity-70 disabled:cursor-not-allowed';
const textLink = 'font-bold text-[#8ab6ff] hover:text-white focus:outline-none focus-visible:underline';

export function Login({ onLogin }: LoginProps) {
  const [viewState, setViewState] = useState<ViewState>('login');
  // Default dummy values as requested
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<FormError>(null);
  // Terms & Conditions / Privacy Policy reader
  const [legalDoc, setLegalDoc] = useState<LegalDocId | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const refs: Record<FieldName, React.RefObject<HTMLInputElement | null>> = {
    name: nameRef,
    email: emailRef,
    password: passwordRef,
  };

  const goTo = (view: ViewState) => {
    setErrors({});
    setFormError(null);
    setViewState(view);
  };

  /** Apply validation result; focus the first invalid field. Returns true when valid. */
  const applyValidation = (next: FieldErrors, order: FieldName[]) => {
    setErrors(next);
    const first = order.find((f) => next[f]);
    if (first) {
      refs[first].current?.focus();
      return false;
    }
    return true;
  };

  const clearFieldError = (field: FieldName) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (formError) setFormError(null);
  };

  const attemptLogin = () => {
    setFormError(null);
    setIsLoading(true);
    // Simulate network delay
    setTimeout(() => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setIsLoading(false);
        setFormError({
          kind: 'network',
          message: "We couldn't reach Minutex. Check your internet connection and try again.",
        });
        return;
      }
      if (password !== DEMO_PASSWORD) {
        setIsLoading(false);
        setFormError({
          kind: 'credentials',
          message: 'That email and password don’t match. Check your password or reset it.',
        });
        setErrors({ password: 'Incorrect password.' });
        passwordRef.current?.focus();
        passwordRef.current?.select();
        return;
      }
      onLogin();
    }, 800);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = applyValidation(
      {
        email: validateEmail(email),
        password: password ? undefined : 'Enter your password.',
      },
      ['email', 'password']
    );
    if (valid) attemptLogin();
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = applyValidation(
      {
        name: name.trim() ? undefined : 'Enter your full name.',
        email: validateEmail(email),
        password: !password
          ? 'Create a password.'
          : password.length < MIN_PASSWORD_LENGTH
            ? `Use at least ${MIN_PASSWORD_LENGTH} characters.`
            : undefined,
      },
      ['name', 'email', 'password']
    );
    if (!valid) return;
    setIsLoading(true);
    // Simulate network delay for registration
    setTimeout(() => {
      toast.success('Account created successfully!');
      onLogin();
    }, 1000);
  };

  const handleGoogleLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      toast.success('Successfully logged in with Google');
      onLogin();
    }, 1000);
  };

  const handleAppleLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      toast.success('Successfully logged in with Apple');
      onLogin();
    }, 1000);
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyValidation({ email: validateEmail(email) }, ['email'])) return;
    setIsLoading(true);
    // Simulate network delay
    setTimeout(() => {
      setIsLoading(false);
      goTo('reset-sent');
    }, 1000);
  };

  const AppleIcon = () => (
    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.42 2.21-1.26 3.04-.84.83-1.86 1.31-2.96 1.23-.03-1.09.43-2.2 1.24-3.03.81-.84 1.93-1.35 2.98-1.24zM20.6 17.02c-.52 1.2-.77 1.74-1.44 2.8-.94 1.48-2.26 3.33-3.9 3.34-1.46.01-1.83-.95-3.81-.94-1.98.01-2.39.96-3.85.94-1.64-.02-2.9-1.69-3.84-3.17C1.14 15.86.86 10.9 2.49 8.27c1.16-1.87 2.99-2.96 4.71-2.96 1.75 0 2.85.96 4.3.96 1.4 0 2.26-.96 4.28-.96 1.53 0 3.15.83 4.3 2.27-3.78 2.07-3.17 7.46.52 9.44z" />
    </svg>
  );

  const GoogleIcon = () => (
    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );

  const Spinner = ({ label }: { label: string }) => (
    <span className="flex items-center gap-2">
      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden />
      <span>{label}</span>
    </span>
  );

  const socialButtons = () => (
    <>
      <div className="my-5 flex items-center gap-3 text-sm text-slate-300">
        <span className="h-px flex-1 bg-white/25" aria-hidden />
        Or continue with
        <span className="h-px flex-1 bg-white/25" aria-hidden />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={handleGoogleLogin} disabled={isLoading} className={socialButton}>
          <GoogleIcon />
          Google
        </button>
        <button type="button" onClick={handleAppleLogin} disabled={isLoading} className={socialButton}>
          <AppleIcon />
          Apple
        </button>
      </div>
    </>
  );

  const legalNote = () => (
    <p className="mt-5 text-center text-xs text-slate-300 leading-relaxed">
      By using Minutex, you agree to our{' '}
      <button
        type="button"
        onClick={() => setLegalDoc('terms')}
        className="font-bold text-white hover:text-[#8ab6ff] underline underline-offset-2"
      >
        Terms &amp; Conditions
      </button>{' '}
      and{' '}
      <button
        type="button"
        onClick={() => setLegalDoc('privacy')}
        className="font-bold text-white hover:text-[#8ab6ff] underline underline-offset-2"
      >
        Privacy Policy
      </button>
      , including the processing of your meetings by third-party AI.
    </p>
  );

  return (
    <div className="relative flex min-h-screen w-full bg-slate-950">
      <LegalModal docId={legalDoc} onClose={() => setLegalDoc(null)} />

      {/* Full-screen photo with a dark overlay so the form reads clearly */}
      <img
        src={loginBg}
        alt=""
        aria-hidden
        className="fixed inset-0 h-full w-full object-cover object-[30%_center] pointer-events-none select-none"
      />
      <div
        aria-hidden
        className="fixed inset-0 bg-gradient-to-b from-slate-950/65 via-slate-950/75 to-slate-950/90 pointer-events-none"
      />

      <main className="flex-1 flex flex-col px-4 relative">
        <div className="w-full max-w-sm mx-auto pt-8">
          {/* Logo */}
          <div className="flex items-center">
            <img src={logo} alt="Minutex" className="h-7 w-auto" />
          </div>

          {viewState === 'login' && (
            <div className="mt-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="mb-5">
                <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
                <p className="text-slate-200">Please enter your details to sign in.</p>
              </div>

              <form onSubmit={handleLoginSubmit} noValidate className="space-y-4" aria-label="Sign in">
                {formError && (
                  <div
                    role="alert"
                    className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
                  >
                    {formError.kind === 'network' ? (
                      <WifiOff size={18} className="mt-0.5 shrink-0 text-red-600" aria-hidden />
                    ) : (
                      <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-600" aria-hidden />
                    )}
                    <div className="min-w-0">
                      <p className="font-bold">
                        {formError.kind === 'network' ? 'Connection problem' : "Couldn't sign you in"}
                      </p>
                      <p className="mt-0.5 text-red-700">{formError.message}</p>
                      <div className="mt-2 flex flex-wrap gap-x-4">
                        {formError.kind === 'network' ? (
                          <button type="button" onClick={attemptLogin} className="min-h-11 font-bold text-red-800 underline underline-offset-2">
                            Try again
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setFormError(null);
                                passwordRef.current?.focus();
                                passwordRef.current?.select();
                              }}
                              className="min-h-11 font-bold text-red-800 underline underline-offset-2"
                            >
                              Try again
                            </button>
                            <button
                              type="button"
                              onClick={() => goTo('forgot-password')}
                              className="min-h-11 font-bold text-red-800 underline underline-offset-2"
                            >
                              Reset password
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <AuthField
                  ref={emailRef}
                  id="login-email"
                  label="Email address"
                  icon={Icons.Mail}
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  placeholder="name@company.com"
                  error={errors.email}
                />

                <AuthField
                  ref={passwordRef}
                  id="login-password"
                  label="Password"
                  icon={Icons.Lock}
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError('password');
                  }}
                  placeholder="Enter your password"
                  error={errors.password}
                />

                <div className="flex items-center justify-between">
                  <label htmlFor="remember-me" className="flex items-center gap-2 min-h-11 text-sm font-medium text-slate-200 cursor-pointer">
                    <input
                      id="remember-me"
                      name="remember-me"
                      type="checkbox"
                      className="h-5 w-5 accent-[#0061FF] border-slate-300 rounded"
                    />
                    Remember me
                  </label>

                  <button type="button" onClick={() => goTo('forgot-password')} className={`min-h-11 text-sm ${textLink}`}>
                    Forgot password?
                  </button>
                </div>

                <button type="submit" disabled={isLoading} className={primaryButton}>
                  {isLoading ? <Spinner label="Signing in..." /> : 'Sign in'}
                </button>
              </form>

              {socialButtons()}
              {legalNote()}

              <p className="mt-6 text-center text-sm text-slate-200">
                Don't have an account?{' '}
                <button type="button" onClick={() => goTo('register')} className={`min-h-11 ${textLink}`}>
                  Create an account
                </button>
              </p>
            </div>
          )}

          {viewState === 'register' && (
            <div className="mt-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="mb-5">
                <h2 className="text-2xl font-bold text-white mb-1">Create an account</h2>
                <p className="text-slate-200">Get started with your free trial today.</p>
              </div>

              <form onSubmit={handleRegisterSubmit} noValidate className="space-y-4" aria-label="Create an account">
                <AuthField
                  ref={nameRef}
                  id="register-name"
                  label="Full name"
                  icon={Icons.User}
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError('name');
                  }}
                  placeholder="Alex Johnson"
                  error={errors.name}
                />

                <AuthField
                  ref={emailRef}
                  id="register-email"
                  label="Email address"
                  icon={Icons.Mail}
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  placeholder="name@company.com"
                  error={errors.email}
                />

                <AuthField
                  ref={passwordRef}
                  id="register-password"
                  label="Password"
                  icon={Icons.Lock}
                  type="password"
                  name="new-password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError('password');
                  }}
                  placeholder="Create a password"
                  hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
                  error={errors.password}
                />

                <button type="submit" disabled={isLoading} className={primaryButton}>
                  {isLoading ? <Spinner label="Creating account..." /> : 'Sign up'}
                </button>
              </form>

              {socialButtons()}
              {legalNote()}

              <p className="mt-6 text-center text-sm text-slate-200">
                Already have an account?{' '}
                <button type="button" onClick={() => goTo('login')} className={`min-h-11 ${textLink}`}>
                  Sign in
                </button>
              </p>
            </div>
          )}

          {viewState === 'forgot-password' && (
            <div className="mt-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <button
                type="button"
                onClick={() => goTo('login')}
                className="flex items-center min-h-11 -ml-1 px-1 text-slate-200 hover:text-white mb-4 group transition-colors"
              >
                <Icons.ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" aria-hidden />
                <span className="text-sm font-bold">Back to login</span>
              </button>

              <div className="mb-6">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-4 text-[#8ab6ff]" aria-hidden>
                  <Icons.Lock size={24} />
                </div>
                <h2 className="text-3xl font-bold text-white mb-2">Forgot password?</h2>
                <p className="text-slate-200">No worries, we'll send you reset instructions.</p>
              </div>

              <form onSubmit={handleForgotPasswordSubmit} noValidate className="space-y-5" aria-label="Reset password">
                <AuthField
                  ref={emailRef}
                  id="forgot-email"
                  label="Email address"
                  icon={Icons.Mail}
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  placeholder="name@company.com"
                  error={errors.email}
                />

                <button type="submit" disabled={isLoading} className={primaryButton}>
                  {isLoading ? <Spinner label="Sending link..." /> : 'Reset Password'}
                </button>
              </form>
            </div>
          )}

          {viewState === 'reset-sent' && (
            <div className="mt-10 text-center animate-in fade-in zoom-in-95 duration-300">
              <div className="w-16 h-16 bg-emerald-400/15 rounded-2xl flex items-center justify-center mx-auto mb-6 text-emerald-300" aria-hidden>
                <Icons.CheckCircle2 size={32} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2" role="status">
                Check your email
              </h2>
              <p className="text-slate-200 mb-8 max-w-xs mx-auto">
                We sent a password reset link to <span className="font-bold text-white">{email}</span>
              </p>

              <button
                type="button"
                onClick={() => {
                  setEmail(''); // Clear email for privacy/UX choice
                  goTo('login');
                }}
                className={primaryButton}
              >
                Back to login
              </button>

              <p className="mt-6 text-sm text-slate-200">
                Didn't receive the email?{' '}
                <button type="button" onClick={() => goTo('forgot-password')} className={`min-h-11 ${textLink}`}>
                  Click to resend
                </button>
              </p>
            </div>
          )}
        </div>

        {/* Footer simple */}
        <footer className="w-full max-w-sm mx-auto mt-auto text-center pt-8 pb-6">
          <p className="text-xs text-slate-300">
            © 2026 Minutex AI. All rights reserved.
            <span className="mx-2 text-slate-300" aria-hidden>·</span>
            <button
              type="button"
              onClick={() => setLegalDoc('terms')}
              className="hover:text-white underline-offset-2 hover:underline"
            >
              Terms &amp; Conditions
            </button>
            <span className="mx-2 text-slate-300" aria-hidden>·</span>
            <button
              type="button"
              onClick={() => setLegalDoc('privacy')}
              className="hover:text-white underline-offset-2 hover:underline"
            >
              Privacy Policy
            </button>
          </p>
        </footer>
      </main>
    </div>
  );
}
