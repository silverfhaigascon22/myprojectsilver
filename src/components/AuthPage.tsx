import React, { useState } from "react";
import { motion } from "motion/react";
import { Sparkles, Mail, Lock, Shield, ArrowRight, CornerDownRight } from "lucide-react";

interface AuthPageProps {
  onAuthSuccess: (token: string, email: string) => void;
}

export default function AuthPage({ onAuthSuccess }: AuthPageProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill out all fields.");
      return;
    }

    setLoading(true);
    setError(null);

    const endpoints = isRegister ? "/api/auth/register" : "/api/auth/login";

    try {
      const res = await fetch(endpoints, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Authentication failed. Please check your credentials.");
      }

      onAuthSuccess(data.token, data.user.email);
    } catch (err: any) {
      setError(err.message || "Unable to reach server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdminBypass = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "admin@enterprise.com", password: "admin123" }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Admin login bypass failed.");
      }

      onAuthSuccess(data.token, data.user.email);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between" id="auth-root">
      {/* Decorative corporate top border */}
      <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-600 w-full" />

      <main className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="max-w-md w-full bg-white border border-slate-200/80 shadow-xl rounded-2xl overflow-hidden flex flex-col">
          {/* Card header banner */}
          <div className="bg-slate-900 px-8 py-6 text-white text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.15),rgba(255,255,255,0))]" />
            
            <div className="inline-flex items-center justify-center p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400 mb-3 relative z-10">
              <Sparkles className="w-6 h-6" />
            </div>
            
            <h1 className="text-2xl font-bold tracking-tight font-sans relative z-10" id="brand-title">
              AI Opportunity Hub
            </h1>
            <p className="text-slate-400 text-xs font-mono mt-1 uppercase tracking-widest relative z-10">
              Enterprise Prioritization Console
            </p>
          </div>

          <div className="p-8 flex-1 flex flex-col">
            {/* Tab switch control */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg text-sm mb-6" id="auth-tabs">
              <button
                type="button"
                onClick={() => { setIsRegister(false); setError(null); }}
                className={`py-2 text-center rounded-md font-medium transition-all ${
                  !isRegister
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-500 hover:text-slate-950"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setIsRegister(true); setError(null); }}
                className={`py-2 text-center rounded-md font-medium transition-all ${
                  isRegister
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-500 hover:text-slate-950"
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-lg text-sm mb-4 flex items-start gap-2.5"
                id="error-banner"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                <span className="leading-snug">{error}</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@organization.com"
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-slate-400 focus:ring-1 focus:ring-slate-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter secure password"
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:border-slate-400 focus:ring-1 focus:ring-slate-400"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-slate-900 border border-slate-950 text-white font-medium text-sm rounded-lg hover:bg-slate-800 focus:outline-hidden active:scale-98 transition-all flex items-center justify-center gap-1.5 shadow-sm mt-2 disabled:opacity-75"
                id="auth-submit-btn"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>{isRegister ? "Register & Enter" : "Sign In to Hub"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="relative flex py-4 items-center" id="divider">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-4 text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                IT Review Mode
              </span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>

            {/* Quick Demo Bypass Access Button */}
            <button
              type="button"
              onClick={handleAdminBypass}
              disabled={loading}
              className="w-full py-2.5 px-4 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100/70 text-emerald-800 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2 mb-2"
              id="admin-bypass-btn"
            >
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              <span>Use Admin Bypass Account (Instant Test)</span>
            </button>

            <div className="mt-4 p-3 bg-slate-50 border border-slate-102 rounded-lg text-[11px] text-slate-500 leading-relaxed font-sans">
              <div className="flex items-start gap-1">
                <CornerDownRight className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <p>
                  Signing in automatically pre-seeds the prioritizer with the <strong className="text-slate-700">30 standard enterprise quick-wins</strong> from the Strategy Canvas to evaluate immediately!
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer credits */}
      <footer className="py-6 text-center text-[11px] text-slate-400 font-mono">
        <p>AI Opportunity prioritizer Console V1.0 • Enterprise IT Division</p>
      </footer>
    </div>
  );
}
