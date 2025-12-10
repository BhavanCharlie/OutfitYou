import React, { useState, useEffect } from 'react';
import { Sparkles, Mail, Lock, User, ArrowRight, Check, ChevronLeft, Loader2, AlertCircle, ShieldAlert } from 'lucide-react';
import PrivacyModal from './PrivacyModal';

type AuthView = 'WELCOME' | 'SIGN_IN' | 'REGISTER';

interface AuthScreensProps {
  onLogin: () => void;
}

// Shared wrapper for the card look with gradient border
const CardWrapper = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <div className={`relative group ${className}`}>
      {/* Gradient Border/Spill */}
      <div className="absolute -inset-[2px] bg-gradient-to-r from-brand-300 via-purple-300 to-brand-300 rounded-3xl opacity-60 blur-sm group-hover:opacity-80 transition duration-1000 group-hover:duration-200 animate-gradient-xy"></div>
      <div className="absolute -inset-[1px] bg-gradient-to-r from-brand-200 via-indigo-200 to-brand-200 rounded-3xl opacity-100"></div>
      
      {/* Main Content */}
      <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl p-8 sm:p-10 border border-white/50">
          {children}
      </div>
  </div>
);

const AuthScreens: React.FC<AuthScreensProps> = ({ onLogin }) => {
  const [currentView, setCurrentView] = useState<AuthView>('WELCOME');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [isSecure, setIsSecure] = useState(true);

  // Form State - Pre-filled with mock user
  const [email, setEmail] = useState('demo@outfityou.com');
  const [password, setPassword] = useState('password123');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    // Basic Security Check: Warn if not HTTPS (ignoring localhost)
    if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        setIsSecure(false);
    }
  }, []);

  const validateEmail = (email: string) => /\S+@\S+\.\S+/.test(email);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
    }

    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      // Mock credential check
      if (email === 'error@example.com') {
          setError("Email or password is incorrect. Please try again.");
          setIsLoading(false);
      } else {
          setIsLoading(false);
          onLogin();
      }
    }, 1500);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
        setError("Please enter your name.");
        return;
    }
    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
    }
    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    if (!agreed) {
        setError("You must agree to the Terms & Privacy Policy.");
        return;
    }

    setIsLoading(true);
    setTimeout(() => {
        setIsLoading(false);
        onLogin();
    }, 1500);
  };

  const renderWelcome = () => (
    <div className="flex flex-col items-center text-center animate-fade-in px-2">
       <div className="relative mb-8 group cursor-default">
          <div className="absolute inset-0 bg-brand-400 blur-2xl opacity-20 group-hover:opacity-40 transition-opacity rounded-full animate-pulse"></div>
          <div className="relative w-24 h-24 bg-gradient-to-br from-brand-500 to-brand-700 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-brand-500/30 rotate-3 transition-transform group-hover:rotate-6">
            <Sparkles size={48} strokeWidth={1.5} className="fill-white/20" />
          </div>
        </div>
      
      <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-4 bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
        Welcome to OutfitYou
      </h1>
      <p className="text-xl text-slate-500 mb-12 max-w-md leading-relaxed font-light">
        Turn your wardrobe into a personal stylist.
      </p>

      <div className="w-full max-w-sm space-y-4">
        <button 
          onClick={() => setCurrentView('REGISTER')}
          className="w-full py-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl font-bold text-lg hover:from-brand-600 hover:to-brand-500 hover:shadow-2xl hover:shadow-brand-500/30 hover:-translate-y-1 transition-all duration-300 shadow-xl shadow-slate-900/10 active:translate-y-0 relative overflow-hidden group"
        >
            <span className="relative z-10">Create an Account</span>
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
        </button>
        <button 
          onClick={() => setCurrentView('SIGN_IN')}
          className="w-full py-4 bg-white text-slate-700 border border-slate-200 rounded-2xl font-bold text-lg hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 active:translate-y-0"
        >
          Sign In
        </button>
      </div>

      {!isSecure && (
        <div className="mt-8 flex items-center gap-2 text-amber-600 bg-amber-50 px-4 py-2 rounded-full text-xs font-bold border border-amber-200">
            <ShieldAlert size={14} /> Connection not secure. Do not enter real passwords.
        </div>
      )}
    </div>
  );

  const renderSignIn = () => (
    <div className="w-full max-w-md mx-auto animate-slide-up px-2">
      <CardWrapper>
          <button onClick={() => { setCurrentView('WELCOME'); setError(null); }} className="mb-6 text-slate-400 hover:text-brand-600 flex items-center gap-1 text-sm font-semibold transition-colors group">
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back
          </button>

          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Sign In</h2>
            <p className="text-slate-500">Good to see you again. Let's get you styled.</p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-5">
            <div className="space-y-4">
                <div className="relative group/input">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-brand-600 transition-colors" size={20} />
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:bg-white outline-none transition-all font-medium"
                    />
                </div>
                <div className="relative group/input">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-brand-600 transition-colors" size={20} />
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:bg-white outline-none transition-all font-medium"
                    />
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-xl border border-red-100 animate-fade-in">
                    <AlertCircle size={16} className="shrink-0" /> {error}
                </div>
            )}

            <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-gradient-to-r from-brand-600 to-brand-500 text-white rounded-2xl font-bold text-base hover:shadow-2xl hover:shadow-brand-500/30 hover:-translate-y-1 transition-all duration-300 disabled:opacity-70 disabled:cursor-wait flex items-center justify-center gap-2 mt-2 relative overflow-hidden group"
            >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
                {isLoading ? <Loader2 size={20} className="animate-spin" /> : <>Continue <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>}
            </button>

            <div className="flex flex-col items-center gap-4 mt-6">
                <button type="button" className="text-sm font-semibold text-slate-500 hover:text-brand-600 transition-colors">
                    Forgot password?
                </button>
                <div className="text-sm text-slate-400">
                    New here? <button type="button" onClick={() => {setCurrentView('REGISTER'); setError(null);}} className="text-brand-600 font-bold hover:underline">Create an account</button>
                </div>
            </div>
          </form>
      </CardWrapper>
    </div>
  );

  const renderRegister = () => (
    <div className="w-full max-w-md mx-auto animate-slide-up px-2">
      <CardWrapper>
          <button onClick={() => { setCurrentView('WELCOME'); setError(null); }} className="mb-6 text-slate-400 hover:text-brand-600 flex items-center gap-1 text-sm font-semibold transition-colors group">
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back
          </button>

          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-2 leading-tight">Create your account</h2>
            <p className="text-slate-500">Upload your clothes, get smart outfit ideas.</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
                <div className="relative group/input">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-brand-600 transition-colors" size={20} />
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="What should we call you?"
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:bg-white outline-none transition-all font-medium"
                    />
                </div>
                <div className="relative group/input">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-brand-600 transition-colors" size={20} />
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:bg-white outline-none transition-all font-medium"
                    />
                </div>
                <div className="relative group/input">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-brand-600 transition-colors" size={20} />
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create a password"
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:bg-white outline-none transition-all font-medium"
                    />
                </div>
                <div className="relative group/input">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-brand-600 transition-colors" size={20} />
                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:bg-white outline-none transition-all font-medium"
                    />
                </div>

                <label className="flex items-start gap-3 p-1 cursor-pointer group">
                    <div className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${agreed ? 'bg-brand-600 border-brand-600' : 'border-slate-300 bg-white group-hover:border-brand-400'}`}>
                        {agreed && <Check size={12} className="text-white" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                    <span className="text-sm text-slate-500 select-none group-hover:text-slate-700 transition-colors">
                        I agree to the <button type="button" onClick={() => setShowPrivacy(true)} className="font-semibold text-brand-600 hover:underline">Terms & Privacy Policy</button>
                    </span>
                </label>

            {error && (
                <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-xl border border-red-100 animate-fade-in">
                    <AlertCircle size={16} className="shrink-0" /> {error}
                </div>
            )}

            <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-base hover:bg-brand-600 hover:shadow-2xl hover:shadow-brand-500/30 hover:-translate-y-1 transition-all duration-300 disabled:opacity-70 disabled:cursor-wait flex items-center justify-center gap-2 mt-4 relative overflow-hidden group"
            >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
                {isLoading ? <Loader2 size={20} className="animate-spin" /> : "Create account"}
            </button>
            
            <div className="text-center mt-6 text-sm text-slate-400">
                Already have an account? <button type="button" onClick={() => {setCurrentView('SIGN_IN'); setError(null);}} className="text-brand-600 font-bold hover:underline">Sign In</button>
            </div>
          </form>
      </CardWrapper>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden p-4">
        {/* Background elements specific to auth pages */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(53,87,239,0.15),rgba(255,255,255,0))] -z-10 pointer-events-none"></div>
        <div className="absolute -bottom-40 -left-20 w-80 h-80 bg-brand-100/40 rounded-full blur-3xl -z-10 mix-blend-multiply pointer-events-none"></div>
        <div className="absolute top-20 -right-20 w-80 h-80 bg-indigo-50/60 rounded-full blur-3xl -z-10 mix-blend-multiply pointer-events-none"></div>

        <div className="w-full max-w-xl">
            {currentView === 'WELCOME' && renderWelcome()}
            {currentView === 'SIGN_IN' && renderSignIn()}
            {currentView === 'REGISTER' && renderRegister()}
        </div>

        <PrivacyModal isOpen={showPrivacy} onClose={() => setShowPrivacy(false)} />
    </div>
  );
};

export default AuthScreens;