/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { api } from '../lib/api';
import { FileRecord, YearKey, CategoryKey } from '../types';
import { UploadCloud, Trash2, Edit2, FileText, CheckCircle, AlertTriangle, Search, FileDown, Eye, Info } from 'lucide-react';
import { motion } from 'motion/react';

export default function AdminFiles() {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Upload Form state
  const [selectedYear, setSelectedYear] = useState<YearKey>('1am');
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('furud');
  const [description, setDescription] = useState('');
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Edit file metadata state
  const [editingFileId, setEditingFileId] = useState('');
  const [editOriginalName, setEditOriginalName] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // Search filter
  const [searchTerm, setSearchTerm] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadFiles = async () => {
    try {
      setLoading(true);
      const data = await api.getFiles();
      setFiles(data);
    } catch (err: any) {
      setError(err.message || 'فشل جلب قائمة الملفات المرفوعة');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, []);

  // Update default category when year changes to prevent illegal mapping
  useEffect(() => {
    if (selectedYear === 'teacher') {
      setSelectedCategory('word');
    } else {
      setSelectedCategory('furud');
    }
  }, [selectedYear]);

  // Handle drag events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle drop events
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    setError('');
    const ext = file.name.split('.').pop()?.toLowerCase();
    const allowed = ['doc', 'docx', 'pdf', 'zip', 'rar'];
    
    if (!ext || !allowed.includes(ext)) {
      setError('صيغة الملف غير مدعومة! يرجى اختيار ملف بصيغة: PDF, DOC, DOCX, ZIP, RAR');
      setFileToUpload(null);
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      setError('حجم الملف كبير جداً! الحد الأقصى المسموح به هو 100 ميجابايت');
      setFileToUpload(null);
      return;
    }

    setFileToUpload(file);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!fileToUpload) {
      setError('يرجى تحديد ملف أولاً للرفع');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', fileToUpload);
      formData.append('year', selectedYear);
      formData.append('category', selectedCategory);
      formData.append('description', description);

      await api.uploadFile(formData);
      
      setSuccess(`تم رفع ملف "${fileToUpload.name}" بنجاح وحفظه في المجلد الصحيح`);
      setFileToUpload(null);
      setDescription('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      loadFiles();
    } catch (err: any) {
      setError(err.message || 'حدث خطأ غير متوقع أثناء رفع الملف');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (id: string, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف الملف "${name}" بشكل نهائي من الخادم؟`)) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      await api.deleteFile(id);
      setSuccess(`تم حذف الملف "${name}" تماماً من السجلات والقرص الصلب`);
      loadFiles();
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء محاولة حذف الملف');
    }
  };

  const handleStartEdit = (file: FileRecord) => {
    setEditingFileId(file.id);
    setEditOriginalName(file.originalName);
    setEditDescription(file.description);
  };

  const handleSaveEdit = async (id: string) => {
    setError('');
    setSuccess('');

    try {
      await api.updateFile(id, {
        originalName: editOriginalName,
        description: editDescription
      });
      setSuccess('تم تحديث بيانات الملف بنجاح');
      setEditingFileId('');
      loadFiles();
    } catch (err: any) {
      setError(err.message || 'فشل حفظ تعديلات الملف');
    }
  };

  // Helper formatting values
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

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

  const getCategoryLabel = (key: string): string => {
    switch (key) {
      case 'furud': return 'الفروض';
      case 'ikhtibarat': return 'الاختبارات';
      case 'mudhakirat': return 'المذكرات';
      case 'tamarin': return 'سلاسل التمارين';
      case 'word': return 'ملفات Word';
      case 'pdf': return 'مذكرات أستاذ';
      case 'distributions': return 'توزيعات';
      case 'documents': return 'وثائق الأستاذ';
      default: return key;
    }
  };

  const filteredFiles = files.filter(f => 
    f.originalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getYearLabel(f.year).toLowerCase().includes(searchTerm.toLowerCase()) ||
    getCategoryLabel(f.category).toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-6" dir="rtl">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-5">
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <UploadCloud className="h-6 w-6 text-burgundy" />
          رفع وإدارة الملفات التعليمية
        </h2>
        <p className="text-slate-500 text-xs mt-1">
          قم برفع الملفات التعليمية بصيغ Word, PDF, ZIP, RAR ليتم ترتيبها وحفظها آلياً في مجلداتها الصحيحة على الخادم.
        </p>
      </div>

      {/* Messages */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-800 text-xs flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Form (Right Column) */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm sticky top-24">
            <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3 mb-5">
              رفع ملف جديد للمنصة
            </h3>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              {/* Year Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  السنة الدراسية / القسم <span className="text-burgundy">*</span>
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value as YearKey)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:border-burgundy focus:ring-1 focus:ring-burgundy outline-none text-sm text-slate-800 transition-all"
                >
                  <option value="1am">الأولى متوسط</option>
                  <option value="2am">الثانية متوسط</option>
                  <option value="3am">الثالثة متوسط</option>
                  <option value="4am">الرابعة متوسط</option>
                  <option value="teacher">ملفات الأستاذ (القسم المستقل)</option>
                </select>
              </div>

              {/* Category Select (Contextual) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  التصنيف الفرعي للملف <span className="text-burgundy">*</span>
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as CategoryKey)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:border-burgundy focus:ring-1 focus:ring-burgundy outline-none text-sm text-slate-800 transition-all"
                >
                  {selectedYear === 'teacher' ? (
                    <>
                      <option value="word">ملفات Word</option>
                      <option value="pdf">مذكرات</option>
                      <option value="distributions">توزيعات</option>
                      <option value="documents">وثائق الأستاذ</option>
                    </>
                  ) : (
                    <>
                      <option value="furud">الفروض</option>
                      <option value="ikhtibarat">الاختبارات</option>
                      <option value="mudhakirat">المذكرات</option>
                      <option value="tamarin">سلاسل التمارين</option>
                    </>
                  )}
                </select>
              </div>

              {/* Description Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  وصف مختصر للملف (اختياري)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="اكتب وصفاً ليساعد الطلاب في البحث عنه..."
                  rows={3}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:border-burgundy focus:ring-1 focus:ring-burgundy outline-none text-sm text-slate-800 transition-all resize-none"
                />
              </div>

              {/* Drag and Drop File Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  الملف المراد رفعه <span className="text-burgundy">*</span>
                </label>
                
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                    dragActive 
                      ? 'border-burgundy bg-burgundy/5' 
                      : fileToUpload 
                        ? 'border-emerald-500 bg-emerald-50/50' 
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileChange}
                    accept=".doc,.docx,.pdf,.zip,.rar"
                    className="hidden"
                  />
                  
                  <UploadCloud className={`h-8 w-8 mx-auto mb-3 ${fileToUpload ? 'text-emerald-500' : 'text-slate-400'}`} />
                  
                  {fileToUpload ? (
                    <div className="space-y-1 text-right">
                      <p className="text-xs font-bold text-slate-800 truncate max-w-xs">{fileToUpload.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono">{formatBytes(fileToUpload.size)}</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-xs text-slate-600 font-semibold">اسحب وأفلت الملف هنا أو انقر للتصفح</p>
                      <p className="text-[10px] text-slate-400">الامتدادات المدعومة: PDF, DOC, DOCX, ZIP, RAR</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={uploading || !fileToUpload}
                className="w-full py-2.5 px-4 bg-burgundy hover:bg-burgundy-dark disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <>
                    <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>جاري الرفع للحفظ التلقائي...</span>
                  </>
                ) : (
                  <span>رفع الملف وحفظه</span>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Files List / Search (Left Column) */}
        <div className="lg:col-span-2 space-y-4">
          {/* File Search */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3 shadow-sm focus-within:border-burgundy focus-within:ring-1 focus-within:ring-burgundy transition-all">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="البحث بالاسم، السنة، التصنيف أو الوصف..."
              className="bg-transparent text-sm text-slate-800 placeholder-slate-400 w-full outline-none"
            />
          </div>

          {/* Files grid/list */}
          <div className="space-y-3">
            {loading ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
                <div className="animate-spin rounded-full h-8 w-8 border-3 border-burgundy border-t-transparent mx-auto" />
              </div>
            ) : filteredFiles.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 text-sm shadow-sm">
                لا توجد ملفات مرفوعة مطابقة لبحثك حالياً.
              </div>
            ) : (
              filteredFiles.map((file) => {
                const isEditing = editingFileId === file.id;
                const isWord = file.originalName.endsWith('.doc') || file.originalName.endsWith('.docx');
                const isPdf = file.originalName.endsWith('.pdf');
                
                return (
                  <motion.div
                    key={file.id}
                    layoutId={`file-${file.id}`}
                    className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-4 sm:p-5 shadow-sm transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                      {/* Icon */}
                      <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 border ${
                        isPdf 
                          ? 'bg-rose-50 border-rose-100 text-rose-600' 
                          : isWord 
                            ? 'bg-blue-50 border-blue-100 text-blue-600' 
                            : 'bg-amber-50 border-amber-100 text-amber-600'
                      }`}>
                        <FileText className="h-6 w-6" />
                      </div>

                      {/* Content block */}
                      <div className="flex-1 min-w-0 space-y-1 text-right">
                        {isEditing ? (
                          <div className="space-y-3 mb-3">
                            <input
                              type="text"
                              value={editOriginalName}
                              onChange={(e) => setEditOriginalName(e.target.value)}
                              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:border-burgundy outline-none"
                            />
                            <textarea
                              value={editDescription}
                              onChange={(e) => setEditDescription(e.target.value)}
                              placeholder="وصف الملف..."
                              rows={2}
                              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:border-burgundy outline-none resize-none"
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleSaveEdit(file.id)}
                                className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-md hover:bg-emerald-700 cursor-pointer"
                              >
                                حفظ
                              </button>
                              <button
                                onClick={() => setEditingFileId('')}
                                className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-semibold rounded-md hover:bg-slate-300 cursor-pointer"
                              >
                                إلغاء
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <h4 className="text-sm font-bold text-slate-800 truncate leading-snug">
                              {file.originalName}
                            </h4>
                            
                            {file.description ? (
                              <p className="text-xs text-slate-600 leading-relaxed mt-1">
                                {file.description}
                              </p>
                            ) : (
                              <p className="text-[11px] text-slate-400 italic mt-0.5">لا يوجد وصف للملف.</p>
                            )}

                            {/* Tags & Metadata block */}
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-2 text-[11px] font-medium">
                              <span className="text-slate-400">
                                الحجم:{' '}
                                <span className="font-mono text-slate-600">{formatBytes(file.size)}</span>
                              </span>
                              <span className="text-slate-200">•</span>
                              <span className="text-burgundy font-bold">
                                {getYearLabel(file.year)} ⇠ {getCategoryLabel(file.category)}
                              </span>
                              <span className="text-slate-200">•</span>
                              <span className="text-slate-400">
                                الرفع:{' '}
                                <span className="text-slate-600">
                                  {new Date(file.uploadDate).toLocaleDateString('ar-DZ')}
                                </span>
                              </span>
                              <span className="text-slate-200">•</span>
                              <span className="text-slate-400 inline-flex items-center gap-1">
                                <FileDown className="h-3.5 w-3.5 inline text-slate-300" />
                                التحميلات:{' '}
                                <span className="font-mono text-slate-blue font-bold">{file.downloadCount}</span>
                              </span>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Administrative Actions */}
                      {!isEditing && (
                        <div className="flex sm:flex-col items-center justify-end gap-2 shrink-0 border-t sm:border-t-0 sm:border-r border-slate-100 pt-3 sm:pt-0 sm:pr-4">
                          <button
                            onClick={() => handleStartEdit(file)}
                            title="تعديل اسم أو وصف الملف"
                            className="p-1.5 text-slate-500 hover:text-slate-blue hover:bg-slate-100 rounded-lg border border-slate-200 transition-all cursor-pointer"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteFile(file.id, file.originalName)}
                            title="حذف الملف نهائياً"
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 transition-all cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
