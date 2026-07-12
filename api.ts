/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, FileRecord, PlatformStats, AuthResponse } from '../types';

let authToken = localStorage.getItem('anes_auth_token') || '';

export function setToken(token: string) {
  authToken = token;
  if (token) {
    localStorage.setItem('anes_auth_token', token);
  } else {
    localStorage.removeItem('anes_auth_token');
  }
}

export function getToken(): string {
  return authToken;
}

export function logout() {
  setToken('');
}

// Helper for standard fetch
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }
  
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  if (!response.ok) {
    let errMsg = `خطأ في الخادم (رمز: ${response.status})`;
    if (isJson) {
      try {
        const errData = await response.json();
        errMsg = errData.error || errMsg;
      } catch (e) {
        // Fallback if parsing fails
      }
    } else {
      try {
        const text = await response.text();
        if (text.trim().startsWith('<')) {
          errMsg = `فشل الاتصال بالخادم الداخلي للمنصة أو الجلسة غير صالحة (رمز الحالة: ${response.status})`;
        } else {
          errMsg = text.substring(0, 100) || errMsg;
        }
      } catch (e) {
        // Fallback
      }
    }
    throw new Error(errMsg);
  }

  if (!isJson) {
    throw new Error(`استجابة غير متوقعة من الخادم (توقعنا JSON وتلقينا تنسيقاً آخر). يرجى التحقق من تشغيل الخادم بشكل صحيح.`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  // Auth
  async login(username: string, password: string): Promise<AuthResponse> {
    const data = await request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setToken(data.token);
    return data;
  },

  async getMe(): Promise<{ user: User }> {
    return request<{ user: User }>('/api/auth/me');
  },

  // Users Management (Admin)
  async getUsers(): Promise<User[]> {
    return request<User[]>('/api/admin/users');
  },

  async createUser(userData: Partial<User> & { password?: string }): Promise<User> {
    return request<User>('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async updateUser(id: string, userData: Partial<User> & { password?: string }): Promise<User> {
    return request<User>(`/api/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  async deleteUser(id: string): Promise<{ success: boolean; message: string }> {
    return request<{ success: boolean; message: string }>(`/api/admin/users/${id}`, {
      method: 'DELETE',
    });
  },

  // Files
  async getFiles(filters?: { search?: string; year?: string; category?: string }): Promise<FileRecord[]> {
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.year) params.append('year', filters.year);
    if (filters?.category) params.append('category', filters.category);
    
    const query = params.toString();
    return request<FileRecord[]>(`/api/files${query ? `?${query}` : ''}`);
  },

  async uploadFile(formData: FormData): Promise<FileRecord> {
    return request<FileRecord>('/api/files/upload', {
      method: 'POST',
      body: formData, // fetch automatically sets multipart headers with boundary
    });
  },

  async updateFile(id: string, details: { originalName?: string; description?: string }): Promise<FileRecord> {
    return request<FileRecord>(`/api/files/${id}`, {
      method: 'PUT',
      body: JSON.stringify(details),
    });
  },

  async deleteFile(id: string): Promise<{ success: boolean; message: string }> {
    return request<{ success: boolean; message: string }>(`/api/files/${id}`, {
      method: 'DELETE',
    });
  },

  // Trigger file download securely
  async downloadFile(id: string, originalName: string): Promise<void> {
    if (!authToken) {
      throw new Error('الرجاء تسجيل الدخول لتحميل الملف');
    }

    const response = await fetch(`/api/files/download/${id}`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (!response.ok) {
      let errMsg = 'فشل تحميل الملف';
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        try {
          const errData = await response.json();
          errMsg = errData.error || errMsg;
        } catch (e) {}
      } else {
        try {
          const text = await response.text();
          if (text.trim().startsWith('<')) {
            errMsg = `عذراً، لم نتمكن من الوصول للملف على الخادم (رمز الحالة: ${response.status})`;
          } else {
            errMsg = text.substring(0, 100) || errMsg;
          }
        } catch (e) {}
      }
      throw new Error(errMsg);
    }

    // Convert response stream to blob
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = originalName;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  // Stats
  async getStats(): Promise<PlatformStats> {
    return request<PlatformStats>('/api/stats');
  },

  async trackVisit(): Promise<{ success: boolean; totalVisits: number }> {
    return request<{ success: boolean; totalVisits: number }>('/api/stats/visit', {
      method: 'POST',
    });
  }
};
