import React, { useState } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Icons } from './Icons';
import { toast } from 'sonner';
import logo from '../../assets/logo.png';
import { LegalModal } from './LegalModal';
import { LegalDocId } from './legalContent';

interface LoginProps {
  onLogin: () => void;
}

type ViewState = 'login' | 'register' | 'forgot-password' | 'reset-sent';

export function Login({ onLogin }: LoginProps) {
  const [viewState, setViewState] = useState<ViewState>('login');
  // Default dummy values as requested
  const [email, setEmail] = useState('alex@minutex.ai');
  const [password, setPassword] = useState('password');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // Terms & Conditions / Privacy Policy reader
  const [legalDoc, setLegalDoc] = useState<LegalDocId | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate network delay
    setTimeout(() => {
      onLogin();
    }, 800);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate network delay for registration
    setTimeout(() => {
      toast.success("Account created successfully!");
      onLogin();
    }, 1000);
  };

  const handleGoogleLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      toast.success("Successfully logged in with Google");
      onLogin();
    }, 1000);
  };

  const handleAppleLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      toast.success("Successfully logged in with Apple");
      onLogin();
    }, 1000);
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate network delay
    setTimeout(() => {
      setIsLoading(false);
      setViewState('reset-sent');
    }, 1000);
  };

  const AppleIcon = () => (
    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16.365 1.43c0 1.14-.42 2.21-1.26 3.04-.84.83-1.86 1.31-2.96 1.23-.03-1.09.43-2.2 1.24-3.03.81-.84 1.93-1.35 2.98-1.24zM20.6 17.02c-.52 1.2-.77 1.74-1.44 2.8-.94 1.48-2.26 3.33-3.9 3.34-1.46.01-1.83-.95-3.81-.94-1.98.01-2.39.96-3.85.94-1.64-.02-2.9-1.69-3.84-3.17C1.14 15.86.86 10.9 2.49 8.27c1.16-1.87 2.99-2.96 4.71-2.96 1.75 0 2.85.96 4.3.96 1.4 0 2.26-.96 4.28-.96 1.53 0 3.15.83 4.3 2.27-3.78 2.07-3.17 7.46.52 9.44z" />
    </svg>
  );

  const GoogleIcon = () => (
    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
        <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
        />
        <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
        />
        <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
        />
        <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
        />
    </svg>
  );

  return (
    <div className="flex min-h-screen w-full bg-white">
      <LegalModal docId={legalDoc} onClose={() => setLegalDoc(null)} />

      {/* Left Side - Image & Quote */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <ImageWithFallback 
            src="https://images.unsplash.com/photo-1659430836108-7993b069f176?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhYnN0cmFjdCUyMG9mZmljZSUyMHRlY2hub2xvZ3klMjBnbGFzc21vcnBoaXNtJTIwbWluaW1hbGlzdHxlbnwxfHx8fDE3Njk1ODQ2MzF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Abstract Office"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
        </div>
        
        <div className="relative z-10 flex flex-col justify-end p-16 w-full">
            <div className="mb-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-bold uppercase tracking-wider mb-6">
                    <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                    AI Powered
                </div>
                <h1 className="text-4xl font-bold text-white mb-6 leading-tight">
                    Transform your meetings into <br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">actionable insights.</span>
                </h1>
                <p className="text-slate-300 text-lg max-w-md leading-relaxed">
                    "Minutex has completely revolutionized how our team collaborates. The AI summaries are accurate, timely, and a game-changer for productivity."
                </p>
            </div>
        </div>
      </div>

      {/* Right Side - Content */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24 bg-white relative">
        <div className="w-full max-w-sm mx-auto my-auto pt-10 lg:my-0 lg:pt-0">
            {/* Logo */}
            <div className="flex items-center mb-10">
                <img src={logo} alt="Minutex" className="h-9 w-auto" />
            </div>

            {viewState === 'login' && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome back</h2>
                        <p className="text-slate-500">Please enter your details to sign in.</p>
                    </div>

                    <form onSubmit={handleLoginSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Email address</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Icons.Mail size={18} className="text-slate-400" />
                                </div>
                                <input 
                                    type="email" 
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium sm:text-sm"
                                    placeholder="name@company.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Password</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Icons.Lock size={18} className="text-slate-400" />
                                </div>
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium sm:text-sm"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                                >
                                    {showPassword ? <Icons.EyeOff size={18} /> : <Icons.Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <input
                                    id="remember-me"
                                    name="remember-me"
                                    type="checkbox"
                                    className="h-4 w-4 text-[#0061FF] focus:ring-[#0061FF] border-slate-300 rounded"
                                />
                                <label htmlFor="remember-me" className="ml-2 block text-sm font-medium text-slate-600">
                                    Remember me
                                </label>
                            </div>

                            <div className="text-sm">
                                <button 
                                    type="button"
                                    onClick={() => setViewState('forgot-password')}
                                    className="font-bold text-[#0061FF] hover:text-blue-500 focus:outline-none"
                                >
                                    Forgot password?
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-lg shadow-[#0061FF]/15 text-sm font-bold text-white bg-[#0061FF] hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0061FF] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Signing in...</span>
                                </div>
                            ) : (
                                "Sign in"
                            )}
                        </button>
                    </form>

                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-200"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white text-slate-500">Or continue with</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={handleGoogleLogin}
                            disabled={isLoading}
                            className="w-full flex justify-center items-center py-3 px-4 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-200 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                           <GoogleIcon />
                           Google
                        </button>
                        <button
                            type="button"
                            onClick={handleAppleLogin}
                            disabled={isLoading}
                            className="w-full flex justify-center items-center py-3 px-4 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-200 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                           <AppleIcon />
                           Apple
                        </button>
                    </div>

                    <p className="mt-5 text-center text-xs text-slate-400 leading-relaxed">
                        By using Minutex, you agree to our{' '}
                        <button
                            type="button"
                            onClick={() => setLegalDoc('terms')}
                            className="font-bold text-slate-500 hover:text-[#0061FF] underline-offset-2 hover:underline"
                        >
                            Terms &amp; Conditions
                        </button>
                        {' '}and{' '}
                        <button
                            type="button"
                            onClick={() => setLegalDoc('privacy')}
                            className="font-bold text-slate-500 hover:text-[#0061FF] underline-offset-2 hover:underline"
                        >
                            Privacy Policy
                        </button>
                        , including the processing of your meetings by third-party AI.
                    </p>

                    <div className="mt-8 text-center">
                        <p className="text-sm text-slate-500">
                            Don't have an account?{' '}
                            <button 
                                onClick={() => setViewState('register')}
                                className="font-bold text-[#0061FF] hover:text-blue-600 transition-colors"
                            >
                                Create an account
                            </button>
                        </p>
                    </div>
                </div>
            )}

            {viewState === 'register' && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-slate-900 mb-2">Create an account</h2>
                        <p className="text-slate-500">Get started with your free trial today.</p>
                    </div>

                    <form onSubmit={handleRegisterSubmit} className="space-y-5">
                         <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Full Name</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Icons.User size={18} className="text-slate-400" />
                                </div>
                                <input 
                                    type="text" 
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium sm:text-sm"
                                    placeholder="Alex Johnson"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Email address</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Icons.Mail size={18} className="text-slate-400" />
                                </div>
                                <input 
                                    type="email" 
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium sm:text-sm"
                                    placeholder="name@company.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Password</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Icons.Lock size={18} className="text-slate-400" />
                                </div>
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium sm:text-sm"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                                >
                                    {showPassword ? <Icons.EyeOff size={18} /> : <Icons.Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-lg shadow-[#0061FF]/15 text-sm font-bold text-white bg-[#0061FF] hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0061FF] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Creating account...</span>
                                </div>
                            ) : (
                                "Sign up"
                            )}
                        </button>
                    </form>

                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-200"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white text-slate-500">Or continue with</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={handleGoogleLogin}
                            disabled={isLoading}
                            className="w-full flex justify-center items-center py-3 px-4 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-200 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                           <GoogleIcon />
                           Google
                        </button>
                        <button
                            type="button"
                            onClick={handleAppleLogin}
                            disabled={isLoading}
                            className="w-full flex justify-center items-center py-3 px-4 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-200 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                           <AppleIcon />
                           Apple
                        </button>
                    </div>

                    <p className="mt-5 text-center text-xs text-slate-400 leading-relaxed">
                        By using Minutex, you agree to our{' '}
                        <button
                            type="button"
                            onClick={() => setLegalDoc('terms')}
                            className="font-bold text-slate-500 hover:text-[#0061FF] underline-offset-2 hover:underline"
                        >
                            Terms &amp; Conditions
                        </button>
                        {' '}and{' '}
                        <button
                            type="button"
                            onClick={() => setLegalDoc('privacy')}
                            className="font-bold text-slate-500 hover:text-[#0061FF] underline-offset-2 hover:underline"
                        >
                            Privacy Policy
                        </button>
                        , including the processing of your meetings by third-party AI.
                    </p>

                    <div className="mt-8 text-center">
                        <p className="text-sm text-slate-500">
                            Already have an account?{' '}
                            <button 
                                onClick={() => setViewState('login')}
                                className="font-bold text-[#0061FF] hover:text-blue-600 transition-colors"
                            >
                                Sign in
                            </button>
                        </p>
                    </div>
                </div>
            )}

            {viewState === 'forgot-password' && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                    <button 
                        onClick={() => setViewState('login')}
                        className="flex items-center text-slate-500 hover:text-slate-700 mb-6 group transition-colors"
                    >
                        <Icons.ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-sm font-bold">Back to login</span>
                    </button>
                    
                    <div className="mb-8">
                        <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4 text-[#0061FF]">
                            <Icons.Lock size={24} />
                        </div>
                        <h2 className="text-3xl font-bold text-slate-900 mb-2">Forgot password?</h2>
                        <p className="text-slate-500">No worries, we'll send you reset instructions.</p>
                    </div>

                    <form onSubmit={handleForgotPasswordSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Email address</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Icons.Mail size={18} className="text-slate-400" />
                                </div>
                                <input 
                                    type="email" 
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium sm:text-sm"
                                    placeholder="name@company.com"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-lg shadow-[#0061FF]/15 text-sm font-bold text-white bg-[#0061FF] hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0061FF] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Sending link...</span>
                                </div>
                            ) : (
                                "Reset Password"
                            )}
                        </button>
                    </form>
                </div>
            )}

            {viewState === 'reset-sent' && (
                <div className="text-center animate-in fade-in zoom-in-95 duration-300">
                    <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-green-500">
                        <Icons.CheckCircle2 size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Check your email</h2>
                    <p className="text-slate-500 mb-8 max-w-xs mx-auto">
                        We sent a password reset link to <span className="font-bold text-slate-700">{email}</span>
                    </p>

                    <button 
                        onClick={() => {
                            setEmail(''); // Clear email for privacy/UX choice
                            setViewState('login');
                        }}
                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl text-sm font-bold text-white bg-[#0061FF] hover:bg-blue-600 focus:outline-none transition-all shadow-lg shadow-[#0061FF]/15"
                    >
                        Back to login
                    </button>
                    
                    <p className="mt-6 text-sm text-slate-500">
                        Didn't receive the email?{' '}
                        <button onClick={() => setViewState('forgot-password')} className="font-bold text-[#0061FF] hover:text-blue-500">
                            Click to resend
                        </button>
                    </p>
                </div>
            )}
        </div>
        
        {/* Footer simple */}
        <div className="w-full text-center pt-8 pb-6 lg:absolute lg:bottom-6 lg:left-0 lg:p-0">
             <p className="text-xs text-slate-400">
                © 2026 Minutex AI. All rights reserved.
                <span className="mx-2 text-slate-300">·</span>
                <button
                    type="button"
                    onClick={() => setLegalDoc('terms')}
                    className="hover:text-slate-600 underline-offset-2 hover:underline"
                >
                    Terms &amp; Conditions
                </button>
                <span className="mx-2 text-slate-300">·</span>
                <button
                    type="button"
                    onClick={() => setLegalDoc('privacy')}
                    className="hover:text-slate-600 underline-offset-2 hover:underline"
                >
                    Privacy Policy
                </button>
             </p>
        </div>
      </div>
    </div>
  );
}
