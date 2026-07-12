/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { User } from '../types';
import { UserPlus, Trash2, Edit2, ShieldAlert, Lock, RefreshCw, CheckCircle, XCircle, Search, UserCheck } from 'lucide-react';
import { motion } from 'motion/react';

interface AdminUsersProps {
  currentUser: User;
}

export default function AdminUsers({ currentUser }: AdminUsersProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form State for creating/editing
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [selectedUserId, setSelectedUserId] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'student'>('student');
  const [status, setStatus] = useState<'active' | 'disabled'>('active');

  // Search Filter
  const [searchTerm, setSearchTerm] = useState('');

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await api.getUsers();
      setUsers(data);
    } catch (err: any) {
      setError(err.message || 'فشل تحميل قائمة الحسابات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const clearForm = () => {
    setFormMode('create');
    setSelectedUserId('');
    setUsername('');
    setFullName('');
    setPassword('');
    setRole('student');
    setStatus('active');
  };

  const handleEditClick = (user: User) => {
    setFormMode('edit');
    setSelectedUserId(user.id);
    setUsername(user.username);
    setFullName(user.fullName);
    setPassword(''); // Leave empty, only change if admin types something
    setRole(user.role);
    setStatus(user.status);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (formMode === 'create') {
        if (!username.trim() || !fullName.trim() || !password) {
          setError('يرجى تعبئة جميع الحقول المطلوبة لإنشاء الحساب');
          return;
        }
        await api.createUser({
          username: username.trim(),
          fullName: fullName.trim(),
          password,
          role
        });
        setSuccess(`تم إنشاء حساب المستخدم @${username} بنجاح`);
      } else {
        // Edit mode
        if (!fullName.trim()) {
          setError('الاسم الكامل مطلوب');
          return;
        }
        await api.updateUser(selectedUserId, {
          fullName: fullName.trim(),
          role,
          status,
          ...(password ? { password } : {})
        });
        setSuccess(`تم تعديل حساب المستخدم @${username} بنجاح`);
      }
      clearForm();
      loadUsers();
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء حفظ التعديلات');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (id === currentUser.id) {
      setError('لا يمكنك حذف حسابك الشخصي أثناء تسجيل الدخول');
      return;
    }

    if (!confirm(`هل أنت متأكد تماماً من حذف حساب "${name}" بشكل نهائي؟ لا يمكن استرجاع هذا الإجراء.`)) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      await api.deleteUser(id);
      setSuccess(`تم حذف حساب المستخدم "${name}" بنجاح من المنصة`);
      loadUsers();
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء محاولة حذف الحساب');
    }
  };

  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-6" dir="rtl">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-5">
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <UserCheck className="h-6 w-6 text-burgundy" />
          إدارة حسابات المستخدمين
        </h2>
        <p className="text-slate-500 text-xs mt-1">
          بصفتك مديراً للمنصة، يمكنك إنشاء وتعديل وحظر حسابات الطلاب والأساتذة لتمكينهم من تسجيل الدخول.
        </p>
      </div>

      {/* Messages */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-800 text-xs flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0" />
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
        {/* Right Column: Form (Create/Edit) */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm sticky top-24">
            <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3 mb-5 flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-burgundy" />
              {formMode === 'create' ? 'إنشاء حساب مستخدم جديد' : 'تعديل بيانات الحساب الحالي'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Username (Locked on Edit) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  اسم المستخدم <span className="text-burgundy">*</span>
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={formMode === 'edit'}
                  placeholder="أدخل اسم المستخدم بالإنجليزية"
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 rounded-xl focus:border-burgundy focus:ring-1 focus:ring-burgundy outline-none text-sm font-mono text-slate-800 transition-all"
                  required
                />
                {formMode === 'create' && (
                  <p className="text-[10px] text-slate-400 mt-1">يستخدم لتسجيل الدخول ويجب أن يكون فريداً وبدون مسافات.</p>
                )}
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  الاسم الكامل <span className="text-burgundy">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="مثال: الأستاذ محمد علي، أو الطالب أحمد"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:border-burgundy focus:ring-1 focus:ring-burgundy outline-none text-sm text-slate-800 transition-all"
                  required
                />
              </div>

              {/* Password */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    كلمة المرور {formMode === 'create' && <span className="text-burgundy">*</span>}
                  </label>
                  {formMode === 'edit' && (
                    <span className="text-[10px] text-burgundy">اتركها فارغة لعدم التغيير</span>
                  )}
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={formMode === 'create' ? "أدخل كلمة مرور قوية" : "تغيير كلمة المرور إن رغبت"}
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:border-burgundy focus:ring-1 focus:ring-burgundy outline-none text-sm font-mono text-slate-800 transition-all"
                  required={formMode === 'create'}
                />
              </div>

              {/* Role Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  صلاحيات الحساب <span className="text-burgundy">*</span>
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'admin' | 'student')}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:border-burgundy focus:ring-1 focus:ring-burgundy outline-none text-sm text-slate-800 transition-all"
                >
                  <option value="student">طالب / أستاذ (وصول عادي للمكتبة وتنزيل الملفات)</option>
                  <option value="admin">مسؤول كامل (إدارة الملفات، رفع، حذف، إدارة الحسابات)</option>
                </select>
              </div>

              {/* Status Toggle (Only on Edit) */}
              {formMode === 'edit' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    حالة الحساب <span className="text-burgundy">*</span>
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'active' | 'disabled')}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:border-burgundy focus:ring-1 focus:ring-burgundy outline-none text-sm text-slate-800 transition-all"
                  >
                    <option value="active">نشط ومفعل (يستطيع الدخول للشبكة)</option>
                    <option value="disabled">معطل وموقوف (ممنوع من تسجيل الدخول)</option>
                  </select>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-3">
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 bg-burgundy hover:bg-burgundy-dark text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
                >
                  {formMode === 'create' ? 'إنشاء حساب جديد' : 'حفظ التعديلات'}
                </button>
                {formMode === 'edit' && (
                  <button
                    type="button"
                    onClick={clearForm}
                    className="py-2.5 px-4 bg-slate-200 hover:bg-slate-300 text-slate-750 text-xs font-semibold rounded-xl border border-slate-300 transition-all cursor-pointer"
                  >
                    إلغاء التعديل
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Left Column: Users Table */}
        <div className="lg:col-span-2 space-y-4">
          {/* Table Header Filter */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3 shadow-sm focus-within:border-burgundy focus-within:ring-1 focus-within:ring-burgundy transition-all">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="البحث عن حساب بالاسم الكامل أو اسم المستخدم..."
              className="bg-transparent text-sm text-slate-800 placeholder-slate-400 w-full outline-none"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-3 border-burgundy border-t-transparent" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <p className="text-center py-12 text-slate-400 text-sm">
                لم يتم العثور على أي حسابات مستخدمين مطابقة.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-sm">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-100 text-xs uppercase">
                    <tr>
                      <th className="px-5 py-4 font-semibold">المستخدم</th>
                      <th className="px-5 py-4 font-semibold">الصلاحية</th>
                      <th className="px-5 py-4 font-semibold">تاريخ الإنشاء</th>
                      <th className="px-5 py-4 font-semibold">الحالة</th>
                      <th className="px-5 py-4 font-semibold text-center">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-5 py-4">
                          <div>
                            <span className="font-bold text-slate-800 block">{user.fullName}</span>
                            <span className="text-xs font-semibold text-burgundy block mt-0.5 font-mono" dir="ltr">
                              @{user.username}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          {user.role === 'admin' ? (
                            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-indigo-50 border border-indigo-100 text-indigo-700">
                              مسؤول كامل
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 border border-slate-200 text-slate-600">
                              طالب / وصول عادي
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs font-mono text-slate-500">
                          {new Date(user.createdAt).toLocaleDateString('ar-DZ', {
                            year: 'numeric',
                            month: 'numeric',
                            day: 'numeric'
                          })}
                        </td>
                        <td className="px-5 py-4">
                          {user.status === 'active' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                              <CheckCircle className="h-3 w-3" />
                              مفعل
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-100">
                              <XCircle className="h-3 w-3" />
                              معطل
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleEditClick(user)}
                              title="تعديل الحساب"
                              className="p-1.5 text-slate-500 hover:text-slate-blue hover:bg-slate-100 rounded-lg border border-slate-200 transition-all cursor-pointer"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            
                            {user.id !== currentUser.id ? (
                              <button
                                onClick={() => handleDelete(user.id, user.fullName)}
                                title="حذف الحساب نهائياً"
                                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 transition-all cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-400 font-semibold block px-2 italic">حسابك الحالي</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
