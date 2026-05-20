import React, { useState, useEffect } from 'react';
import { Shield, Key, Lock, Eye, EyeOff, AlertCircle, HelpCircle } from 'lucide-react';
import { isPasswordSet, setBoardPassword, verifyPassword } from '../utils/db';

interface PasswordGateProps {
  onUnlock: (isAdmin: boolean) => void;
  onClose: () => void;
  isAdmin: boolean;
}

export default function PasswordGate({ onUnlock, onClose, isAdmin }: PasswordGateProps) {
  const [hasPassword, setHasPassword] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    checkPasswordStatus();
  }, []);

  const checkPasswordStatus = async () => {
    try {
      const isSet = await isPasswordSet();
      setHasPassword(isSet);
    } catch {
      setError('Database integration error. Restart application.');
    }
  };

  const handleSetupPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters long for security.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      await setBoardPassword(password);
      setSuccess('Board password established successfully! Unlocking admin mode...');
      setTimeout(async () => {
        onUnlock(true);
        onClose();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to establish password.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const isValid = await verifyPassword(password);
      if (isValid) {
        setSuccess('Access granted. Switching to Admin Edit Mode.');
        setTimeout(() => {
          onUnlock(true);
          onClose();
        }, 1200);
      } else {
        setError('Incorrect password. Access denied.');
      }
    } catch (err: any) {
      setError(err.message || 'Verification failure.');
    }
  };

  if (hasPassword === null) {
    return (
      <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white border-2 border-zinc-950 p-6 max-w-sm w-full shadow-[4px_4px_0px_0px_rgba(9,9,11,1)]">
          <p className="font-mono text-center text-zinc-600">Initializing Security Module...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border-2 border-zinc-950 max-w-md w-full shadow-[8px_8px_0px_0px_rgba(9,9,11,1)] overflow-hidden">
        {/* Modal Header */}
        <div className="bg-zinc-950 text-white p-4 flex justify-between items-center border-b-2 border-zinc-950">
          <span className="font-mono font-medium tracking-wide flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-400" />
            {!hasPassword ? 'Initial Security Configuration' : 'Admin Security Access'}
          </span>
          <button 
            onClick={onClose}
            className="text-zinc-400 hover:text-white transition-colors p-1"
            title="Return to Read-Only Mode"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          {/* Welcome Info Banner */}
          {!hasPassword ? (
            <div className="bg-amber-50 border border-amber-300 p-3 mb-6 flex gap-3 text-amber-900 text-sm">
              <Lock className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="font-semibold mb-0.5">Let's secure your local board</p>
                <p>No password is set yet. Create an administrator password to manage tasks, add attachments, and authorize data backups.</p>
              </div>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-300 p-3 mb-6 flex gap-3 text-emerald-900 text-sm">
              <Lock className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="font-semibold mb-0.5">Offline-First Private Session</p>
                <p className="text-emerald-800">The Kanban workspace is currently locked. Enter the local administrative password to modify cards and settings.</p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border-2 border-red-500 text-red-900 p-3 mb-4 rounded-none flex gap-2 items-center font-mono text-xs">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 border-2 border-emerald-500 text-emerald-900 p-3 mb-4 rounded-none flex gap-2 items-center font-mono text-xs animate-pulse">
              <Shield className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* Form Setup vs Log In */}
          {!hasPassword ? (
            <form onSubmit={handleSetupPassword} className="space-y-4">
              <div>
                <label className="block font-mono text-xs text-zinc-700 font-bold uppercase mb-1">
                  Establish Admin Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                    <Key className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter min. 6 characters"
                    className="pl-10 pr-10 py-2 border-2 border-zinc-950 w-full placeholder:text-zinc-400 focus:outline-none focus:ring-0 font-mono text-sm bg-zinc-50 focus:bg-white"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-500 hover:text-zinc-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs text-zinc-700 font-bold uppercase mb-1">
                  Confirm Admin Password
                </label>
                <div className="relative font-mono">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                    <Key className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="pl-10 py-2 border-2 border-zinc-950 w-full placeholder:text-zinc-400 focus:outline-none focus:ring-0 text-sm bg-zinc-50 focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-zinc-950 text-white font-mono font-bold py-2.5 px-4 sticky hover:bg-zinc-800 transition-all border-2 border-transparent active:translate-x-[2px] active:translate-y-[2px] flex justify-center items-center gap-2 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)]"
                >
                  <Shield className="w-4 h-4 text-emerald-400" />
                  Secure Board & Access
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block font-mono text-xs text-zinc-700 font-bold uppercase mb-1">
                  Enter Local Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                    <Key className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Provide passwords..."
                    className="pl-10 pr-10 py-2 border-2 border-zinc-950 w-full placeholder:text-zinc-400 focus:outline-none focus:ring-0 font-mono text-sm bg-zinc-50 focus:bg-white"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-500 hover:text-zinc-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-mono font-bold py-2.5 px-4 border-2 border-zinc-950 active:translate-x-[1px] active:translate-y-[1px] transition-all"
                >
                  View Only
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-zinc-950 text-white font-mono font-bold py-2.5 px-4 hover:bg-zinc-800 transition-all active:translate-x-[1px] active:translate-y-[1px] flex justify-center items-center gap-2 cursor-pointer"
                >
                  <Key className="w-4 h-4" />
                  Unlock Admin
                </button>
              </div>
            </form>
          )}

          {/* Security details footer */}
          <div className="mt-6 pt-4 border-t border-zinc-200 text-center font-mono text-[10px] text-zinc-400 flex justify-center items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Local security via sandbox isolation. No data leaves this device.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
