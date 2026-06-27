import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { MdBolt, MdEmail, MdLock, MdArrowForward } from 'react-icons/md';
import { motion } from 'framer-motion';

export default function LoginPage() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e, demo = false) => {
    e?.preventDefault();
    const loginEmail = demo ? 'demo@salespulse.io' : email;
    const loginPassword = demo ? 'demo' : password;
    if (!loginEmail || (!demo && !loginPassword)) { setError('Please enter your email and password.'); return; }
    setLoading(true); setError('');
    await new Promise(r => setTimeout(r, 800));
    login(loginEmail, remember || demo);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-bg-main dark:bg-slate-950 flex">
      {/* Left panel */}
      <div className="hidden lg:flex w-[480px] bg-primary dark:bg-slate-900 flex-col justify-between p-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <MdBolt className="text-white text-lg" />
          </div>
          <span className="text-white font-bold text-lg tracking-tight">SalesPulse</span>
        </div>

        <div>
          <div className="mb-8">
            <p className="text-teal-400 text-sm font-medium uppercase tracking-wider mb-3">Analytics Platform</p>
            <h2 className="text-white text-3xl font-bold leading-snug mb-4">
              Turn your sales data<br />into clear decisions.
            </h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              Real-time dashboards, automated reports, and AI-powered insights — all in one place for your sales team.
            </p>
          </div>

          <div className="space-y-3">
            {['5,000+ data points analyzed', 'Interactive charts & filters', 'Exportable reports in PDF/CSV'].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                  <div className="w-2 h-2 rounded-full bg-accent" />
                </div>
                <span className="text-gray-400 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-gray-600 text-xs">© 2024 SalesPulse Inc. All rights reserved.</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
              <MdBolt className="text-white text-lg" />
            </div>
            <span className="text-primary dark:text-white font-bold text-lg">SalesPulse</span>
          </div>

          <h1 className="text-2xl font-bold text-primary dark:text-white mb-1">Welcome back</h1>
          <p className="text-gray-500 dark:text-slate-400 text-sm mb-8">Sign in to your analytics dashboard</p>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-danger text-sm rounded-lg px-4 py-2.5 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Email address</label>
              <div className="relative">
                <MdEmail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <MdLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input pl-9"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={e => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-border-color accent-accent"
                />
                <span className="text-sm text-gray-600 dark:text-slate-400">Remember me</span>
              </label>
              <button type="button" className="text-sm text-accent hover:underline">Forgot password?</button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-2.5 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Sign in <MdArrowForward className="text-base" /></>
              )}
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-border-color dark:bg-slate-700" />
            <span className="text-xs text-gray-400">or</span>
            <div className="flex-1 h-px bg-border-color dark:bg-slate-700" />
          </div>

          <button
            onClick={() => handleSubmit(null, true)}
            disabled={loading}
            className="w-full btn-secondary py-2.5 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
            ) : 'Try demo account'}
          </button>

          <p className="text-center text-xs text-gray-400 mt-6">
            Demo: <span className="font-mono text-gray-600 dark:text-slate-400">demo@salespulse.io</span>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
