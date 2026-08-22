import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Moon, Sun, ArrowRight, Compass } from 'lucide-react';
import { Toast } from '../components/Toast';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setDemoLoading(true);
    try {
      await login('demo@taskie.app', 'demouser123');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to start demo workspace');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 bg-[#fbfbfa] dark:bg-[#191919] text-zinc-900 dark:text-zinc-100 relative">
      {/* Top Bar with Theme Toggle */}
      <div className="absolute top-6 right-6">
        <button
          onClick={toggleTheme}
          aria-label="Toggle Theme"
          className="p-2 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/50 dark:hover:bg-zinc-800 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-600" />}
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        {/* Logo */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xl font-bold mb-1 shadow-xs">
            ⚡
          </div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Log in to Taskie
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Think, organize, and track your tasks in one workspace
          </p>
        </div>

        {/* Card */}
        <div className="mt-6 bg-white dark:bg-[#202020] border border-[#e9e9e8] dark:border-[#2f2f2f] p-6 rounded-lg shadow-xs space-y-4">
          {error && <Toast message={error} type="error" onClose={() => setError('')} />}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1 uppercase tracking-wider">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3 py-2 rounded-sm bg-[#f7f6f3] dark:bg-[#191919] border border-[#e9e9e8] dark:border-[#2f2f2f] text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-all"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1 uppercase tracking-wider">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-sm bg-[#f7f6f3] dark:bg-[#191919] border border-[#e9e9e8] dark:border-[#2f2f2f] text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || demoLoading}
              className="w-full mt-2 flex items-center justify-center gap-1.5 py-2 px-4 rounded-sm bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white disabled:opacity-50 text-white dark:text-zinc-900 text-xs font-semibold shadow-xs transition-all"
            >
              {submitting ? (
                <span>Continuing...</span>
              ) : (
                <>
                  <span>Continue with Email</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* One-Click Demo Access for First-Time Viewers */}
          <div className="pt-3 border-t border-[#e9e9e8] dark:border-[#2f2f2f] space-y-2.5">
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={demoLoading || submitting}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-sm bg-zinc-100 dark:bg-zinc-800/80 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <Compass className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
              <span>{demoLoading ? 'Opening Demo Workspace...' : 'Explore Demo Workspace'}</span>
            </button>

            {/* Mock credentials badge */}
            <div className="p-2.5 rounded bg-[#f7f6f3] dark:bg-[#191919] border border-[#e9e9e8] dark:border-[#2f2f2f] text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">Mock Login Details:</span>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('demo@taskie.app');
                    setPassword('demouser123');
                  }}
                  className="text-[10px] text-zinc-600 dark:text-zinc-300 hover:underline font-medium cursor-pointer"
                >
                  Auto-fill
                </button>
              </div>
              <div className="font-mono text-[10px] space-y-0.5">
                <div>Email: <span className="text-zinc-900 dark:text-zinc-200">demo@taskie.app</span></div>
                <div>Password: <span className="text-zinc-900 dark:text-zinc-200">demouser123</span></div>
              </div>
            </div>
          </div>

          <div className="text-center pt-2 border-t border-[#e9e9e8] dark:border-[#2f2f2f]">
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              No account?{' '}
              <Link
                to="/signup"
                className="font-semibold text-zinc-900 dark:text-zinc-100 underline hover:text-zinc-600"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
