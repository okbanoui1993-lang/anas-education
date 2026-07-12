/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { api } from '../lib/api';
import { AuthResponse } from '../types';
import { ShieldCheck, User as UserIcon, Lock, AlertTriangle, GraduationCap } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginProps {
  onLoginSuccess: (auth: AuthResponse) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('يرجى ملء جميع حقول تسجيل الدخول');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await api.login(username, password);
      onLoginSuccess(data);
    } catch (err: any) {
      setError(err.message || 'فشل الاتصال بالخادم، يرجى المحاولة لاحقاً');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] px-4 bg-slate-50 text-slate-800">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden"
      >
        {/* Glow effect */}
        <div className="absolute top-0 right-1/4 w-32 h-32 bg-burgundy/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-slate-blue/5 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center mb-8 relative">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-burgundy/10 border border-burgundy/20 flex items-center justify-center text-burgundy mb-4 shadow-sm">
            <GraduationCap className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">منصة أنس التعليمية</h2>
          <p className="text-xs text-slate-500">
            أهلاً بك، يرجى تسجيل الدخول للوصول إلى الفروض، الاختبارات والملفات التعليمية
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-800 text-xs flex items-start gap-3"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
            <div className="leading-relaxed">{error}</div>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              اسم المستخدم <span className="text-burgundy">*</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400">
                <UserIcon className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="أدخل اسم المستخدم الممنوح لك"
                dir="ltr"
                className="w-full pr-10 pl-4 py-3 bg-white border border-slate-200 rounded-xl focus:border-burgundy focus:ring-1 focus:ring-burgundy outline-none text-sm text-slate-900 transition-all font-mono"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              كلمة المرور <span className="text-burgundy">*</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="أدخل كلمة المرور"
                dir="ltr"
                className="w-full pr-10 pl-4 py-3 bg-white border border-slate-200 rounded-xl focus:border-burgundy focus:ring-1 focus:ring-burgundy outline-none text-sm text-slate-900 transition-all font-mono"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-burgundy hover:bg-burgundy-dark disabled:bg-slate-100 disabled:text-slate-400 text-white text-sm font-bold rounded-xl shadow-md shadow-burgundy/10 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <ShieldCheck className="h-5 w-5" />
                <span>دخول آمن للمنصة</span>
              </>
            )}
          </button>
        </form>


      </motion.div>
    </div>
  );
}
