/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { FileRecord, YearKey, CategoryKey } from '../types';
import { Search, Download, FileText, Calendar, HardDrive, CheckCircle, AlertTriangle, Library, ArrowLeft, RefreshCw, BookOpen, GraduationCap, ArrowRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function FileBrowser() {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Dual view mode state
  const [viewMode, setViewMode] = useState<'dashboard' | 'browser'>('dashboard');

  // Filtering states
  const [activeYear, setActiveYear] = useState<YearKey>('1am');
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('furud');
  const [searchQuery, setSearchQuery] = useState('');

  // Downloading feedback state (stores file id currently downloading)
  const [downloadingId, setDownloadingId] = useState('');
  const [downloadSuccessId, setDownloadSuccessId] = useState('');

  const loadFiles = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.getFiles({
        year: activeYear,
        category: activeCategory,
        search: searchQuery
      });
      setFiles(data);
    } catch (err: any) {
      setError(err.message || 'عذراً، حدث خطأ أثناء تحميل الملفات');
    } finally {
      setLoading(false);
    }
  };

  // Trigger reload when filter changes
  useEffect(() => {
    if (viewMode === 'browser') {
      loadFiles();
    }
  }, [activeYear, activeCategory, viewMode]);

  // Adjust default category when active year changes to prevent illegal mappings
  const handleYearChange = (year: YearKey) => {
    setActiveYear(year);
    if (year === 'teacher') {
      setActiveCategory('word');
    } else {
      setActiveCategory('furud');
    }
    setSearchQuery('');
    setViewMode('browser');
  };

  // Perform a debounced-like reload on manual search submit or clicking Search button
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (viewMode === 'dashboard') {
      setViewMode('browser');
    }
    loadFiles();
  };

  const handleDownload = async (file: FileRecord) => {
    setDownloadingId(file.id);
    setError('');
    try {
      await api.downloadFile(file.id, file.originalName);
      
      // Flash success animation
      setDownloadSuccessId(file.id);
      setTimeout(() => setDownloadSuccessId(''), 2000);
      
      // Reload files list to update download count dynamically in-place
      const updatedFiles = await api.getFiles({ year: activeYear, category: activeCategory, search: searchQuery });
      setFiles(updatedFiles);
    } catch (err: any) {
      setError(err.message || 'فشل تحميل الملف، يرجى إعادة المحاولة');
    } finally {
      setDownloadingId('');
    }
  };

  // Formatting helpers
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const years = [
    { key: '1am' as YearKey, label: 'السنة الأولى متوسط', desc: 'اكتشف المحتوى المخصص للسنة الأولى', color: 'bg-slate-blue hover:bg-slate-blue-dark', isBurgundy: false },
    { key: '2am' as YearKey, label: 'السنة الثانية متوسط', desc: 'اكتشف المحتوى المخصص للسنة الثانية', color: 'bg-burgundy hover:bg-burgundy-dark', isBurgundy: true },
    { key: '3am' as YearKey, label: 'السنة الثالثة متوسط', desc: 'اكتشف المحتوى المخصص للسنة الثالثة', color: 'bg-slate-blue hover:bg-slate-blue-dark', isBurgundy: false },
    { key: '4am' as YearKey, label: 'السنة الرابعة متوسط', desc: 'اكتشف المحتوى المخصص للسنة الرابعة', color: 'bg-burgundy hover:bg-burgundy-dark', isBurgundy: true }
  ];

  const categoriesMap: Record<YearKey, { key: CategoryKey; label: string }[]> = {
    '1am': [
      { key: 'furud', label: 'الفروض' },
      { key: 'ikhtibarat', label: 'الاختبارات' },
      { key: 'mudhakirat', label: 'المذكرات' },
      { key: 'tamarin', label: 'سلاسل التمارين' }
    ],
    '2am': [
      { key: 'furud', label: 'الفروض' },
      { key: 'ikhtibarat', label: 'الاختبارات' },
      { key: 'mudhakirat', label: 'المذكرات' },
      { key: 'tamarin', label: 'سلاسل التمارين' }
    ],
    '3am': [
      { key: 'furud', label: 'الفروض' },
      { key: 'ikhtibarat', label: 'الاختبارات' },
      { key: 'mudhakirat', label: 'المذكرات' },
      { key: 'tamarin', label: 'سلاسل التمارين' }
    ],
    '4am': [
      { key: 'furud', label: 'الفروض' },
      { key: 'ikhtibarat', label: 'الاختبارات' },
      { key: 'mudhakirat', label: 'المذكرات' },
      { key: 'tamarin', label: 'سلاسل التمارين' }
    ],
    'teacher': [
      { key: 'word', label: 'ملفات Word للأستاذ' },
      { key: 'pdf', label: 'حقيبة المذكرات' },
      { key: 'distributions', label: 'التوزيعات السنوية' },
      { key: 'documents', label: 'الوثائق الرسمية للأستاذ' }
    ]
  };

  const getYearLabel = (key: YearKey) => {
    if (key === 'teacher') return 'ملفات الأستاذ';
    const found = years.find(y => y.key === key);
    return found ? found.label : 'المستوى الدراسي';
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-8" dir="rtl">
      
      {/* Search & Header Section (Unified for both modes) */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-200 pb-6 gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <Library className="h-7 w-7 text-burgundy" />
            المكتبة التعليمية الرقمية
          </h2>
          <p className="text-slate-500 text-xs mt-1.5 font-medium">
            اختر المستوى الدراسي والتصنيف للوصول الفوري لملفات الفروض والاختبارات المحفوظة بالخادم.
          </p>
        </div>

        {/* Localized search bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2.5 w-full md:w-96 shrink-0">
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex items-center gap-2 flex-1 shadow-sm focus-within:border-burgundy focus-within:ring-1 focus-within:ring-burgundy transition-all">
            <Search className="h-4.5 w-4.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="البحث بالاسم والكلمات المفتاحية..."
              className="bg-transparent text-xs text-slate-800 placeholder-slate-400 w-full outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-burgundy hover:bg-burgundy-dark text-white text-xs font-bold rounded-xl shadow-md shadow-burgundy/10 transition-all cursor-pointer shrink-0"
          >
            بحث
          </button>
        </form>
      </div>

      {viewMode === 'dashboard' ? (
        /* DASHBOARD MODE: Matching the uploaded image exactly */
        <div className="space-y-12">
          
          {/* Main levels cards grid (RTL grid - 1am on right, 4am on left) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {years.map((year) => (
              <motion.div
                key={year.key}
                whileHover={{ y: -6, scale: 1.02 }}
                onClick={() => handleYearChange(year.key)}
                className={`relative overflow-hidden rounded-2xl ${year.color} p-6 h-48 flex flex-col justify-between text-white shadow-md cursor-pointer transition-all duration-300 group`}
              >
                {/* Dotted/decorative background element */}
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />

                {/* Top: Files tag */}
                <div className="flex justify-between items-start">
                  <span className="bg-white/10 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-lg">
                    ملفات
                  </span>
                  <BookOpen className="h-5 w-5 text-white/50 group-hover:text-white transition-colors" />
                </div>

                {/* Bottom: Level Titles */}
                <div className="relative z-10 text-right">
                  <h3 className="text-xl font-black tracking-tight leading-none mb-1">
                    {year.label}
                  </h3>
                  <p className="text-white/80 text-[11px] font-medium leading-relaxed">
                    {year.desc}
                  </p>
                </div>

                {/* Background Watermark Icon */}
                <div className="absolute -bottom-6 -left-6 text-white/10 group-hover:text-white/15 transition-all duration-300 pointer-events-none">
                  {year.isBurgundy ? (
                    <GraduationCap className="h-28 w-28" />
                  ) : (
                    <BookOpen className="h-28 w-28" />
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Teacher Files Banner (If they want to access special teacher folder) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between shadow-sm gap-4">
            <div className="flex items-center gap-4 text-right">
              <div className="h-12 w-12 rounded-xl bg-slate-blue/10 text-slate-blue flex items-center justify-center shrink-0">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">قسم ملفات الأستاذ الخاصة</h3>
                <p className="text-xs text-slate-500 mt-0.5">التوزيعات السنوية، والوثائق الرسمية، وحقيبة المذكرات التربوية الشاملة.</p>
              </div>
            </div>
            <button
              onClick={() => handleYearChange('teacher')}
              className="px-5 py-2.5 bg-slate-blue hover:bg-slate-blue-dark text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              <span>تصفح ملفات الأستاذ</span>
              <ArrowLeft className="h-4 w-4 shrink-0" />
            </button>
          </div>

          {/* Smart Educational Tools Section */}
          <div className="space-y-6 pt-4 text-center">
            <div className="relative inline-block">
              <h3 className="text-2xl font-black text-slate-900 px-6 pb-2.5">
                الأدوات التعليمية الذكية
              </h3>
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-1 rounded-full bg-slate-blue" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: 'صانع المذكرات الذكي', desc: 'توليد مذكرات دروس تربوية مفصلة', icon: <BookOpen className="h-6 w-6" /> },
                { title: 'توليد أعمال موجهة', desc: 'إنشاء أوراق عمل وأنشطة تعليمية هادفة', icon: <FileText className="h-6 w-6" /> },
                { title: 'توليد سلاسل تمارين', desc: 'تجميع تمارين متدرجة ومحاكاة الحلول', icon: <Sparkles className="h-6 w-6" /> },
                { title: 'صانع الاختبارات والحلول', desc: 'بناء اختبارات نموذجية مع دليل التصحيح المنهجي', icon: <CheckCircle className="h-6 w-6" /> }
              ].map((tool, idx) => (
                <div
                  key={idx}
                  className="relative overflow-hidden bg-slate-blue text-white rounded-2xl p-6 h-48 flex flex-col justify-center items-center text-center shadow-md border border-slate-blue-dark/50 group"
                >
                  {/* Grid layout with dots representing the texture in user's image */}
                  <div className="absolute inset-x-0 bottom-0 top-1/2 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:12px_12px] opacity-40" />

                  {/* Icon Circle */}
                  <div className="h-12 w-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center mb-4 text-white group-hover:scale-110 transition-transform duration-300">
                    {tool.icon}
                  </div>

                  {/* Title and Description */}
                  <h4 className="text-base font-bold tracking-tight mb-1 text-white relative z-10">
                    {tool.title}
                  </h4>
                  <p className="text-white/70 text-[10px] leading-relaxed max-w-[180px] relative z-10">
                    {tool.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>
      ) : (
        /* FILE BROWSER/LIST VIEW */
        <div className="space-y-6">
          
          {/* Back button and Current level info */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white border border-slate-200/80 p-4 rounded-xl gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewMode('dashboard')}
                className="p-2 text-slate-500 hover:text-burgundy hover:bg-slate-100 rounded-lg border border-slate-200 transition-all cursor-pointer"
                title="العودة للرئيسية"
              >
                <ArrowRight className="h-5 w-5" />
              </button>
              <div>
                <span className="text-[10px] font-bold text-burgundy uppercase tracking-wider block">المستوى الحالي</span>
                <h3 className="text-lg font-black text-slate-900">{getYearLabel(activeYear)}</h3>
              </div>
            </div>

            {/* Quick switcher tabs inside browser */}
            <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl">
              {(['1am', '2am', '3am', '4am', 'teacher'] as YearKey[]).map((yKey) => (
                <button
                  key={yKey}
                  onClick={() => handleYearChange(yKey)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    activeYear === yKey
                      ? 'bg-white text-slate-blue shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {yKey === 'teacher' ? 'ملفات الأستاذ' : yKey === '1am' ? '1م' : yKey === '2am' ? '2م' : yKey === '3am' ? '3م' : '4م'}
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
            {/* Right Side: Secondary Category Filters */}
            <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-1.5">
                التصنيفات المتاحة:
              </h3>
              <div className="flex flex-row lg:flex-col gap-2 overflow-x-auto flex-nowrap lg:flex-wrap pb-1 lg:pb-0 no-scrollbar scrollbar-none">
                {categoriesMap[activeYear].map((cat) => (
                  <button
                    key={cat.key}
                    onClick={() => setActiveCategory(cat.key)}
                    className={`w-auto lg:w-full text-center lg:text-right px-4 py-2.5 text-xs font-bold rounded-xl shrink-0 transition-all cursor-pointer whitespace-nowrap lg:whitespace-normal ${
                      activeCategory === cat.key
                        ? 'bg-burgundy/10 text-burgundy border border-burgundy/20 font-extrabold shadow-xs'
                        : 'bg-slate-50 lg:bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-100 lg:border-transparent'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Left Side: Files Listing Grid */}
            <div className="lg:col-span-3 space-y-4">
              {loading ? (
                <div className="flex justify-center items-center py-24 bg-white border border-slate-200 rounded-2xl shadow-xs">
                  <div className="animate-spin rounded-full h-8 w-8 border-3 border-burgundy border-t-transparent" />
                </div>
              ) : files.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-20 text-center text-slate-500 shadow-sm">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                  <p className="text-sm font-bold text-slate-800">عذراً، لا توجد ملفات متوفرة في هذا القسم حالياً</p>
                  <p className="text-xs text-slate-400 mt-1.5 leading-normal">يرجى من مدير المنصة رفع ملفات وتصنيفها في هذا القسم.</p>
                  {searchQuery && (
                    <button
                      onClick={() => { setSearchQuery(''); loadFiles(); }}
                      className="mt-5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      إلغاء البحث والعودة
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <AnimatePresence>
                    {files.map((file) => {
                      const isWord = file.originalName.endsWith('.doc') || file.originalName.endsWith('.docx');
                      const isPdf = file.originalName.endsWith('.pdf');
                      const isDownloading = downloadingId === file.id;
                      const isSuccess = downloadSuccessId === file.id;

                      return (
                        <motion.div
                          key={file.id}
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-200"
                        >
                          <div className="space-y-3.5">
                            {/* Title and Icon */}
                            <div className="flex items-start gap-3 text-right">
                              <div className={`h-10 w-10 rounded-xl flex items-center justify-center border shrink-0 ${
                                isPdf 
                                  ? 'bg-rose-50 border-rose-100 text-rose-600' 
                                  : isWord 
                                    ? 'bg-blue-50 border-blue-100 text-blue-600' 
                                    : 'bg-amber-50 border-amber-100 text-amber-600'
                              }`}>
                                <FileText className="h-5.5 w-5.5" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h4 className="text-sm font-bold text-slate-800 leading-normal truncate" title={file.originalName}>
                                  {file.originalName}
                                </h4>
                                <p className="text-[10px] text-slate-400 font-mono mt-0.5" dir="ltr">
                                  {formatBytes(file.size)}
                                </p>
                              </div>
                            </div>

                            {/* Description */}
                            {file.description && (
                              <p className="text-xs text-slate-600 leading-relaxed text-right line-clamp-3 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                {file.description}
                              </p>
                            )}
                          </div>

                          {/* Footer: Date & Download Action */}
                          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                            <div className="flex flex-col text-[10px] text-slate-400 text-right gap-1 font-medium">
                              <span className="flex items-center gap-1.5">
                                <Calendar className="h-3 w-3 text-slate-300" />
                                تاريخ الرفع: {new Date(file.uploadDate).toLocaleDateString('ar-DZ')}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <HardDrive className="h-3 w-3 text-slate-300" />
                                حملت: <span className="font-mono text-slate-blue font-bold">{file.downloadCount} مرة</span>
                              </span>
                            </div>

                            {/* Download Trigger */}
                            <button
                              onClick={() => handleDownload(file)}
                              disabled={isDownloading}
                              className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-sm ${
                                isSuccess
                                  ? 'bg-emerald-600 text-white'
                                  : isDownloading
                                    ? 'bg-slate-100 text-slate-400'
                                    : 'bg-slate-blue hover:bg-slate-blue-dark text-white'
                              }`}
                            >
                              {isSuccess ? (
                                <>
                                  <CheckCircle className="h-4 w-4" />
                                  <span>اكتمل التنزيل</span>
                                </>
                              ) : isDownloading ? (
                                <>
                                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-slate-400" />
                                  <span>جاري...</span>
                                </>
                              ) : (
                                <>
                                  <Download className="h-4 w-4" />
                                  <span>تحميل</span>
                                </>
                              )}
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
