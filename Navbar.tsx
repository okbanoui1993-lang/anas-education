/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User } from '../types';
import { LogOut, User as UserIcon, BookOpen, GraduationCap } from 'lucide-react';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  onNavigate: (tab: 'home' | 'users' | 'upload' | 'stats') => void;
  activeTab: string;
}

export default function Navbar({ user, onLogout, onNavigate, activeTab }: NavbarProps) {
  return (
    <header className="bg-white border-b border-slate-200 text-slate-800 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Right side: Logo & Branding */}
          <div className="flex items-center space-x-reverse space-x-4">
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-burgundy text-white font-bold shadow-md shadow-burgundy/10">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
                منصة أنس التعليمية
              </h1>
              <span className="text-[10px] font-mono text-burgundy block tracking-wider font-semibold">
                anes-cem.ai.studio.com
              </span>
            </div>
          </div>

          {/* Center: Navigation pills (only visible if logged in) */}
          {user && (
            <nav className="hidden md:flex space-x-reverse space-x-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
              <button
                onClick={() => onNavigate('home')}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer ${
                  activeTab === 'home'
                    ? 'bg-slate-blue text-white font-semibold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                المكتبة التعليمية
              </button>
              
              {user.role === 'admin' && (
                <>
                  <button
                    onClick={() => onNavigate('upload')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer ${
                      activeTab === 'upload'
                        ? 'bg-slate-blue text-white font-semibold shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    رفع وإدارة الملفات
                  </button>
                  <button
                    onClick={() => onNavigate('users')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer ${
                      activeTab === 'users'
                        ? 'bg-slate-blue text-white font-semibold shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    إدارة الحسابات
                  </button>
                  <button
                    onClick={() => onNavigate('stats')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer ${
                      activeTab === 'stats'
                        ? 'bg-slate-blue text-white font-semibold shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    لوحة الإحصائيات
                  </button>
                </>
              )}
            </nav>
          )}

          {/* Left side: User Profile / Logout */}
          <div className="flex items-center space-x-reverse space-x-3">
            {user ? (
              <>
                <div className="hidden sm:flex flex-col items-end">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                      user.role === 'admin' 
                        ? 'bg-rose-50 text-burgundy border-burgundy/10' 
                        : 'bg-slate-50 text-slate-blue border-slate-blue/10'
                    }`}>
                      {user.role === 'admin' ? 'مدير المنصة' : 'طالب'}
                    </span>
                    <span className="text-sm font-medium text-slate-700">
                      {user.fullName}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">@{user.username}</span>
                </div>
                
                <button
                  onClick={onLogout}
                  title="تسجيل الخروج"
                  className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl border border-slate-200 transition-all cursor-pointer"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-1.5 text-xs text-burgundy bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-100">
                <BookOpen className="h-4 w-4" />
                <span>يرجى تسجيل الدخول للوصول للملفات</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
