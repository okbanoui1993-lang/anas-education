/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { api, setToken, logout } from './lib/api';
import { User, AuthResponse } from './types';
import Navbar from './components/Navbar';
import Login from './components/Login';
import FileBrowser from './components/FileBrowser';
import AdminFiles from './components/AdminFiles';
import AdminUsers from './components/AdminUsers';
import DashboardStats from './components/DashboardStats';
import { GraduationCap, BookOpen, User as UserIcon, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'users' | 'upload' | 'stats'>('home');

  // Verify session on startup
  useEffect(() => {
    const initSession = async () => {
      const storedToken = localStorage.getItem('anes_auth_token');
      if (storedToken) {
        setToken(storedToken);
        try {
          const data = await api.getMe();
          setUser(data.user);
        } catch (err) {
          // Stale or invalid token, clean it up
          logout();
          setUser(null);
        }
      }
      setLoading(false);
    };

    const recordVisit = async () => {
      try {
        await api.trackVisit();
      } catch (err) {
        console.error('Error tracking visit:', err);
      }
    };

    initSession();
    recordVisit();
  }, []);

  const handleLoginSuccess = (auth: AuthResponse) => {
    setUser(auth.user);
    setActiveTab('home');
  };

  const handleLogout = () => {
    logout();
    setUser(null);
    setActiveTab('home');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-slate-800">
        <div className="relative flex items-center justify-center mb-4">
          <div className="animate-ping absolute inline-flex h-12 w-12 rounded-full bg-burgundy/20"></div>
          <div className="relative h-10 w-10 rounded-xl bg-burgundy flex items-center justify-center text-white font-bold">
            <GraduationCap className="h-6 w-6" />
          </div>
        </div>
        <p className="text-xs font-medium text-slate-500 animate-pulse font-mono tracking-wider">
          جاري تهيئة منصة أنس التعليمية...
        </p>
      </div>
    );
  }

  // Not logged in -> Show Login page
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar user={null} onLogout={() => {}} onNavigate={() => {}} activeTab="" />
        <main>
          <Login onLoginSuccess={handleLoginSuccess} />
        </main>
      </div>
    );
  }

  // Logged in -> Render active tabs
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800" dir="rtl">
      {/* Dynamic Header / Navbar */}
      <Navbar
        user={user}
        onLogout={handleLogout}
        onNavigate={setActiveTab}
        activeTab={activeTab}
      />

      {/* Main content viewport */}
      <main className="flex-grow pb-16">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          {activeTab === 'home' && <FileBrowser />}

          {activeTab === 'upload' && (
            user.role === 'admin' ? (
              <AdminFiles />
            ) : (
              <UnauthorizedBlock />
            )
          )}

          {activeTab === 'users' && (
            user.role === 'admin' ? (
              <AdminUsers currentUser={user} />
            ) : (
              <UnauthorizedBlock />
            )
          )}

          {activeTab === 'stats' && (
            user.role === 'admin' ? (
              <DashboardStats />
            ) : (
              <UnauthorizedBlock />
            )
          )}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-1.5">
          <p className="font-semibold text-slate-700">منصة أنس التعليمية لسنوات التعليم المتوسط</p>
          <p className="font-mono text-[10px] text-slate-400">anes-cem.ai.studio.com © 2026</p>
          <p className="text-[10px] text-slate-500">
            تخزين سحابي محلي متكامل لتأمين واستضافة المذكرات والفروض لطلابنا الكرام.
          </p>
        </div>
      </footer>
    </div>
  );
}

function UnauthorizedBlock() {
  return (
    <div className="max-w-md mx-auto text-center py-20 px-4">
      <div className="h-12 w-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 flex items-center justify-center mx-auto mb-4">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-slate-800 mb-1">وصول غير مصرح به!</h3>
      <p className="text-xs text-slate-500">
        عذراً، لا تمتلك الصلاحيات الكافية لاستعراض هذه الصفحة الإدارية. يرجى مراجعة مسؤول المنصة.
      </p>
    </div>
  );
}
