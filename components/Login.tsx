import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppRoute } from '../types';
import { Mail, Lock, ArrowRight, Zap } from 'lucide-react';

const Login: React.FC = () => {
  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: wire to backend POST /api/auth/login
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-slate-50">
      <div className="w-full max-w-md">
        <div className="bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-gray-100">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-50 rounded-2xl mb-4">
              <Zap className="text-emerald-600 w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold text-[#0a192f]">
              Login to Energy Desk
            </h1>
            <p className="text-slate-500 text-sm mt-2">
              For admin and energy desk users
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  placeholder="you@acsenergy.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="password"
                  name="password"
                  required
                  value={form.password}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-4 bg-[#0a192f] text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg flex items-center justify-center gap-2"
            >
              Sign in <ArrowRight size={18} />
            </button>
          </form>

          <p className="text-center text-slate-500 text-sm mt-6">
            Forgot password?{' '}
            <a href="#" className="text-emerald-600 font-medium hover:underline">
              Reset
            </a>
          </p>
        </div>

        <p className="text-center text-slate-500 text-sm mt-8">
          Not an energy desk user?{' '}
          <Link to={AppRoute.Home} className="text-emerald-600 font-medium hover:underline">
            Back to home
          </Link>
          {' · '}
          <Link to={AppRoute.Assessment} className="text-emerald-600 font-medium hover:underline">
            Start assessment
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
