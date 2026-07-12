/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: 'admin' | 'student';
  status: 'active' | 'disabled';
  createdAt: string;
}

export interface UserWithPassword extends User {
  passwordHash: string;
}

export type YearKey = '1am' | '2am' | '3am' | '4am' | 'teacher';

export type CategoryKey = 
  | 'furud' 
  | 'ikhtibarat' 
  | 'mudhakirat' 
  | 'tamarin'
  | 'word'
  | 'pdf'
  | 'distributions'
  | 'documents';

export interface FileRecord {
  id: string;
  originalName: string;
  fileName: string;
  relativePath: string; // relative to uploads/
  size: number; // in bytes
  uploadDate: string;
  downloadCount: number;
  description: string;
  year: YearKey;
  category: CategoryKey;
}

export interface PlatformStats {
  totalVisits: number;
  totalDownloads: number;
  totalFiles: number;
  totalUsers: number;
  yearDistribution: Record<string, number>;
  categoryDistribution: Record<string, number>;
}

export interface AuthResponse {
  token: string;
  user: User;
}
