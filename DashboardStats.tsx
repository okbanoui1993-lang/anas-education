/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { PlatformStats } from '../types';
import { Eye, Download, FileText, Users, BarChart3, TrendingUp, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function DashboardStats() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await api.getStats();
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'فشل تحميل بيانات الإحصائيات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-burgundy border-t-transparent" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-rose-50 border border-rose-100 text-rose-800 p-4 rounded-xl text-center max-w-lg mx-auto my-10 text-sm font-semibold">
        {error || 'عذراً، لم نتمكن من جلب إحصائيات النظام'}
      </div>
    );
  }

  // Formatting helper for years
  const getYearLabel = (key: string): string => {
    switch (key) {
      case '1am': return 'الأولى متوسط';
      case '2am': return 'الثانية متوسط';
      case '3am': return 'الثالثة متوسط';
      case '4am': return 'الرابعة متوسط';
      case 'teacher': return 'ملفات الأستاذ';
      default: return key;
    }
  };

  // Formatting helper for categories
  const getCategoryLabel = (key: string): string => {
    switch (key) {
      case 'furud': return 'الفروض';
      case 'ikhtibarat': return 'الاختبارات';
      case 'mudhakirat': return 'المذكرات الدراسية';
      case 'tamarin': return 'سلاسل التمارين';
      case 'word': return 'ملفات Word للأستاذ';
      case 'pdf': return 'حقيبة مذكرات الأستاذ';
      case 'distributions': return 'التوزيعات السنوية';
      case 'documents': return 'الوثائق الرسمية للأستاذ';
      default: return key;
    }
  };

  // Safe percentage helper
  const getPercentage = (value: number, total: number): number => {
    if (!total || total === 0) return 0;
    return Math.round((value / total) * 100);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-6" dir="rtl">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-200 pb-5 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-burgundy" />
            لوحة الإحصائيات والتحليلات للمنصة
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            متابعة حية لحجم التفاعل، عدد التحميلات، ومجموع الملفات المرفوعة حسب كل سنة وتصنيف.
          </p>
        </div>
        <button
          onClick={loadStats}
          className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 hover:border-slate-300 transition-all cursor-pointer self-start md:self-auto shadow-sm"
        >
          تحديث البيانات
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Card 1: Visits */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-burgundy/5 rounded-full blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">إجمالي الزيارات</span>
            <div className="h-9 w-9 rounded-xl bg-burgundy/10 border border-burgundy/20 flex items-center justify-center text-burgundy">
              <Eye className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-slate-900">
              {stats.totalVisits}
            </span>
            <span className="text-xs text-emerald-600 font-bold mr-2 flex items-center gap-0.5 mt-1">
              <TrendingUp className="h-3 w-3 inline" />
              مستمر بالارتفاع
            </span>
          </div>
        </motion.div>

        {/* Card 2: Downloads */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">إجمالي التحميلات</span>
            <div className="h-9 w-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <Download className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-slate-900">
              {stats.totalDownloads}
            </span>
            <p className="text-[10px] text-slate-400 mt-1 font-medium">ملف تم تنزيله من المنصة</p>
          </div>
        </motion.div>

        {/* Card 3: Files */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">إجمالي الملفات المرفوعة</span>
            <div className="h-9 w-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <FileText className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-slate-900">
              {stats.totalFiles}
            </span>
            <p className="text-[10px] text-slate-400 mt-1 font-medium">وثيقة متوفرة حالياً بالخادم</p>
          </div>
        </motion.div>

        {/* Card 4: Users */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">الحسابات النشطة</span>
            <div className="h-9 w-9 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-slate-900">
              {stats.totalUsers}
            </span>
            <p className="text-[10px] text-slate-400 mt-1 font-medium">مستخدم مسموح له بدخول المنصة</p>
          </div>
        </motion.div>
      </div>

      {/* Visual Distributions Bars (Custom High-End SVG & Tailwind Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Years Distribution */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3 mb-5">
            توزيع الملفات حسب السنوات الدراسية
          </h3>
          
          <div className="space-y-4.5">
            {Object.keys(stats.yearDistribution || {}).map((yearKey) => {
              const fileCount = stats.yearDistribution[yearKey] || 0;
              const percentage = getPercentage(fileCount, stats.totalFiles);
              
              return (
                <div key={yearKey} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-700 font-semibold">{getYearLabel(yearKey)}</span>
                    <span className="text-slate-500 font-semibold">
                      {fileCount} ملف <span className="text-[10px] text-burgundy font-mono mr-1.5">({percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200/50">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                      className="bg-gradient-to-l from-burgundy to-slate-blue h-full rounded-full"
                    />
                  </div>
                </div>
              );
            })}
            
            {stats.totalFiles === 0 && (
              <p className="text-center text-slate-400 text-xs py-8">
                لا توجد ملفات مرفوعة حالياً لحساب توزيع الإحصائيات.
              </p>
            )}
          </div>
        </div>

        {/* Categories Distribution */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3 mb-5">
            توزيع الملفات حسب التصنيفات الفرعية
          </h3>
          
          <div className="space-y-4.5">
            {Object.keys(stats.categoryDistribution || {}).map((catKey) => {
              const fileCount = stats.categoryDistribution[catKey] || 0;
              const percentage = getPercentage(fileCount, stats.totalFiles);
              
              // Skip showing categories with 0 files to keep dashboard uncluttered and impactful
              if (fileCount === 0 && stats.totalFiles > 0) return null;

              return (
                <div key={catKey} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-700 font-semibold">{getCategoryLabel(catKey)}</span>
                    <span className="text-slate-500 font-semibold">
                      {fileCount} ملف <span className="text-[10px] text-burgundy font-mono mr-1.5">({percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200/50">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                      className="bg-gradient-to-l from-slate-blue to-burgundy h-full rounded-full"
                    />
                  </div>
                </div>
              );
            })}

            {stats.totalFiles === 0 && (
              <p className="text-center text-slate-400 text-xs py-8">
                لا توجد ملفات مرفوعة حالياً لحساب توزيع الإحصائيات.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Safety Notice Panel */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-3">
        <HelpCircle className="h-5 w-5 text-burgundy shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-slate-800 block mb-1">ℹ️ حول نظام التخزين المحلي الآمن:</span>
          تعتمد منصة أنس التعليمية على نظام التخزين المحلي والملفات المهيكلة (JSON Database) على الخادم الخاص بالمنصة، مما يضمن أعلى درجات السرعة والأمان التام لملفات المتوسط والأساتذة، دون الحاجة للاتصال بقواعد بيانات خارجية بطيئة أو مكلفة. يتم تخزين الملفات الثابتة آلياً في مجلدات متخصصة ومصنفة لتسريع الاستدعاء والتحميل.
        </div>
      </div>
    </div>
  );
}
