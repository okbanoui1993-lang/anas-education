/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { User, UserWithPassword, FileRecord, PlatformStats, YearKey, CategoryKey } from './src/types';

const app = express();
const PORT = 3000;

// Setup directories
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
const DATA_DIR = path.join(process.cwd(), 'data');

const YEARS: YearKey[] = ['1am', '2am', '3am', '4am'];
const YEAR_CATEGORIES: CategoryKey[] = ['furud', 'ikhtibarat', 'mudhakirat', 'tamarin'];
const TEACHER_CATEGORIES: CategoryKey[] = ['word', 'pdf', 'distributions', 'documents'];

const USERS_FILE = path.join(DATA_DIR, 'users.json');
const FILES_FILE = path.join(DATA_DIR, 'files.json');
const STATS_FILE = path.join(DATA_DIR, 'stats.json');

// Session secret
const SESSION_SECRET = process.env.SESSION_SECRET || 'anes-cem-secret-key-2026';

// Helper: Hash password with SHA-256
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Helper: Token generator (JWT-like HMAC signed token)
function generateToken(payload: { id: string; username: string; role: 'admin' | 'student' }): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 30 * 24 * 60 * 60 * 1000 })).toString('base64url');
  const signature = crypto.createHmac('sha256', SESSION_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${signature}`;
}

// Helper: Token verifier
function verifyToken(token: string): { id: string; username: string; role: 'admin' | 'student' } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, signature] = parts;
    const expectedSignature = crypto.createHmac('sha256', SESSION_SECRET).update(`${header}.${body}`).digest('base64url');
    if (signature !== expectedSignature) return null;
    
    const decodedBody = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8'));
    if (decodedBody.exp < Date.now()) return null; // Expired
    
    return decodedBody;
  } catch (err) {
    return null;
  }
}

// Initialize Directories
function initDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  // Academic years subdirs
  YEARS.forEach(year => {
    const yearDir = path.join(UPLOADS_DIR, year);
    if (!fs.existsSync(yearDir)) fs.mkdirSync(yearDir, { recursive: true });
    
    YEAR_CATEGORIES.forEach(cat => {
      const catDir = path.join(yearDir, cat);
      if (!fs.existsSync(catDir)) fs.mkdirSync(catDir, { recursive: true });
    });
  });

  // Teacher files subdirs
  const teacherDir = path.join(UPLOADS_DIR, 'teacher');
  if (!fs.existsSync(teacherDir)) fs.mkdirSync(teacherDir, { recursive: true });
  
  TEACHER_CATEGORIES.forEach(cat => {
    const catDir = path.join(teacherDir, cat);
    if (!fs.existsSync(catDir)) fs.mkdirSync(catDir, { recursive: true });
  });

  // Seed default admin user or update to requested admin
  let users: UserWithPassword[] = [];
  if (fs.existsSync(USERS_FILE)) {
    try {
      users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
    } catch (e) {
      users = [];
    }
  }

  // Ensure admin 'okbanoui' exists with correct credentials
  const adminIndex = users.findIndex(u => u.username === 'okbanoui');
  if (adminIndex === -1) {
    const oldAdminIndex = users.findIndex(u => u.username === 'admin');
    if (oldAdminIndex !== -1) {
      users[oldAdminIndex] = {
        ...users[oldAdminIndex],
        username: 'okbanoui',
        fullName: 'الأستاذ عقبة',
        passwordHash: hashPassword('okbanoui1993')
      };
    } else {
      users.push({
        id: 'usr-admin-okba',
        username: 'okbanoui',
        fullName: 'الأستاذ عقبة',
        role: 'admin',
        status: 'active',
        createdAt: new Date().toISOString(),
        passwordHash: hashPassword('okbanoui1993')
      });
    }
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } else {
    users[adminIndex].passwordHash = hashPassword('okbanoui1993');
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  }

  // Seed default files file
  if (!fs.existsSync(FILES_FILE)) {
    fs.writeFileSync(FILES_FILE, JSON.stringify([], null, 2), 'utf-8');
  }

  // Seed default stats
  if (!fs.existsSync(STATS_FILE)) {
    const defaultStats: PlatformStats = {
      totalVisits: 148,
      totalDownloads: 32,
      totalFiles: 0,
      totalUsers: 1,
      yearDistribution: { '1am': 0, '2am': 0, '3am': 0, '4am': 0, 'teacher': 0 },
      categoryDistribution: {
        'furud': 0, 'ikhtibarat': 0, 'mudhakirat': 0, 'tamarin': 0,
        'word': 0, 'pdf': 0, 'distributions': 0, 'documents': 0
      }
    };
    fs.writeFileSync(STATS_FILE, JSON.stringify(defaultStats, null, 2), 'utf-8');
  }
}

// Call directories initialization
initDirs();

// Read/Write JSON utils
function readUsers(): UserWithPassword[] {
  try {
    const content = fs.readFileSync(USERS_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    return [];
  }
}

function writeUsers(users: UserWithPassword[]): void {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
}

function readFiles(): FileRecord[] {
  try {
    const content = fs.readFileSync(FILES_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    return [];
  }
}

function writeFiles(files: FileRecord[]): void {
  fs.writeFileSync(FILES_FILE, JSON.stringify(files, null, 2), 'utf-8');
}

function readStats(): PlatformStats {
  try {
    const content = fs.readFileSync(STATS_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    return {
      totalVisits: 0,
      totalDownloads: 0,
      totalFiles: 0,
      totalUsers: 0,
      yearDistribution: {},
      categoryDistribution: {}
    };
  }
}

function writeStats(stats: PlatformStats): void {
  fs.writeFileSync(STATS_FILE, JSON.stringify(stats, null, 2), 'utf-8');
}

// Multer Upload setup (to memory first so we can parse body parameters cleanly)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
});

// Express middlewares
app.use(express.json());

// Auth middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'الرجاء تسجيل الدخول أولاً' });
  }

  const tokenPayload = verifyToken(token);
  if (!tokenPayload) {
    return res.status(401).json({ error: 'جلسة العمل غير صالحة أو منتهية الصلاحية' });
  }

  // Double check status in users list
  const users = readUsers();
  const dbUser = users.find(u => u.id === tokenPayload.id);
  if (!dbUser) {
    return res.status(401).json({ error: 'المستخدم غير موجود' });
  }

  if (dbUser.status === 'disabled') {
    return res.status(403).json({ error: 'تم تعطيل هذا الحساب من قبل الإدارة' });
  }

  req.user = dbUser;
  req.token = token;
  next();
};

const requireAdmin = (req: any, res: any, next: any) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'عذراً، هذه الصلاحية للمدير فقط' });
  }
  next();
};

// ==================== API ENDPOINTS ====================

// 1. Auth: Login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'يرجى إدخال اسم المستخدم وكلمة المرور' });
  }

  const users = readUsers();
  const normalizedUsername = username.trim().toLowerCase();
  const user = users.find(u => u.username.toLowerCase() === normalizedUsername);

  if (!user) {
    return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
  }

  if (user.status === 'disabled') {
    return res.status(403).json({ error: 'هذا الحساب معطل حالياً من قبل الإدارة' });
  }

  const hashedInput = hashPassword(password);
  if (user.passwordHash !== hashedInput) {
    return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
  }

  const token = generateToken({ id: user.id, username: user.username, role: user.role });
  
  // Exclude password in response
  const { passwordHash, ...userWithoutPassword } = user;
  res.json({
    token,
    user: userWithoutPassword
  });
});

// 2. Auth: Get current session user
app.get('/api/auth/me', authenticateToken, (req: any, res) => {
  const { passwordHash, ...userWithoutPassword } = req.user;
  res.json({ user: userWithoutPassword });
});

// 3. Admin: List all users
app.get('/api/admin/users', authenticateToken, requireAdmin, (req, res) => {
  const users = readUsers();
  const safeUsers = users.map(({ passwordHash, ...u }) => u);
  res.json(safeUsers);
});

// 4. Admin: Create user
app.post('/api/admin/users', authenticateToken, requireAdmin, (req, res) => {
  const { username, fullName, password, role } = req.body;

  if (!username || !fullName || !password || !role) {
    return res.status(400).json({ error: 'يرجى ملء جميع الحقول المطلوبة' });
  }

  if (role !== 'admin' && role !== 'student') {
    return res.status(400).json({ error: 'نوع الحساب غير صالح' });
  }

  const users = readUsers();
  const normalizedUsername = username.trim().toLowerCase();

  if (users.some(u => u.username.toLowerCase() === normalizedUsername)) {
    return res.status(400).json({ error: 'اسم المستخدم هذا مستخدم بالفعل' });
  }

  const newUser: UserWithPassword = {
    id: 'usr-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
    username: normalizedUsername,
    fullName: fullName.trim(),
    role,
    status: 'active',
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword(password)
  };

  users.push(newUser);
  writeUsers(users);

  // Update total user count in stats
  const stats = readStats();
  stats.totalUsers = users.length;
  writeStats(stats);

  const { passwordHash, ...safeUser } = newUser;
  res.status(201).json(safeUser);
});

// 5. Admin: Edit user (including change password/disable/role)
app.put('/api/admin/users/:id', authenticateToken, requireAdmin, (req: any, res) => {
  const { id } = req.params;
  const { fullName, role, status, password } = req.body;

  const users = readUsers();
  const userIndex = users.findIndex(u => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ error: 'المستخدم غير موجود' });
  }

  const user = users[userIndex];

  // Prevent self locking / disabling / demoting
  if (req.user.id === id) {
    if (status === 'disabled') {
      return res.status(400).json({ error: 'لا يمكنك تعطيل حسابك الشخصي' });
    }
    if (role !== 'admin') {
      return res.status(400).json({ error: 'لا يمكنك سحب صلاحية المدير من حسابك الشخصي' });
    }
  }

  if (fullName) user.fullName = fullName.trim();
  if (role && (role === 'admin' || role === 'student')) user.role = role;
  if (status && (status === 'active' || status === 'disabled')) user.status = status;
  if (password) user.passwordHash = hashPassword(password);

  users[userIndex] = user;
  writeUsers(users);

  const { passwordHash, ...safeUser } = user;
  res.json(safeUser);
});

// 6. Admin: Delete user
app.delete('/api/admin/users/:id', authenticateToken, requireAdmin, (req: any, res) => {
  const { id } = req.params;

  if (req.user.id === id) {
    return res.status(400).json({ error: 'لا يمكنك حذف حسابك الشخصي أثناء تسجيل الدخول' });
  }

  const users = readUsers();
  const filteredUsers = users.filter(u => u.id !== id);

  if (users.length === filteredUsers.length) {
    return res.status(404).json({ error: 'المستخدم غير موجود' });
  }

  writeUsers(filteredUsers);

  // Update total user count in stats
  const stats = readStats();
  stats.totalUsers = filteredUsers.length;
  writeStats(stats);

  res.json({ success: true, message: 'تم حذف المستخدم بنجاح' });
});

// 7. Files: List/Search/Filter
app.get('/api/files', authenticateToken, (req, res) => {
  const { search, year, category } = req.query;
  let files = readFiles();

  // Filters
  if (year) {
    files = files.filter(f => f.year === year);
  }
  if (category) {
    files = files.filter(f => f.category === category);
  }

  // Search filter
  if (search) {
    const query = (search as string).trim().toLowerCase();
    files = files.filter(f => 
      f.originalName.toLowerCase().includes(query) || 
      f.description.toLowerCase().includes(query)
    );
  }

  // Sort files by latest upload date
  files.sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());

  res.json(files);
});

// 8. Files: Admin Upload File
app.post('/api/files/upload', authenticateToken, requireAdmin, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'لم يتم اختيار أي ملف للرفع' });
  }

  const { year, category, description } = req.body;

  if (!year || !category) {
    return res.status(400).json({ error: 'يرجى تحديد السنة الدراسية والتصنيف' });
  }

  // Validate Year
  if (!YEARS.includes(year) && year !== 'teacher') {
    return res.status(400).json({ error: 'السنة الدراسية المحددة غير صالحة' });
  }

  // Validate Category
  const allowedCategories = year === 'teacher' ? TEACHER_CATEGORIES : YEAR_CATEGORIES;
  if (!allowedCategories.includes(category)) {
    return res.status(400).json({ error: 'التصنيف المحدد غير صالح لهذه السنة الدراسية' });
  }

  // Decode original filename from latin1 to utf-8 to fix Multer's default Arabic characters encoding issue
  const originalName = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
  const ext = path.extname(originalName).toLowerCase().replace('.', '');
  const allowedExtensions = ['doc', 'docx', 'pdf', 'zip', 'rar'];
  if (!allowedExtensions.includes(ext)) {
    return res.status(400).json({ error: 'صيغة الملف غير مدعومة. الصيغ المسموح بها: DOC, DOCX, PDF, ZIP, RAR' });
  }

  // Generate safe and unique file name to avoid overwrite, supporting Arabic characters, spaces, dots, dashes, and underscores
  const hash = crypto.randomBytes(6).toString('hex');
  const safeName = originalName.replace(/[^a-zA-Z0-9\u0600-\u06FF\s._-]/g, '_');
  const uniqueFileName = `${path.basename(safeName, path.extname(safeName))}_${hash}${path.extname(safeName)}`;

  // Correct path placement
  const targetDir = year === 'teacher' 
    ? path.join(UPLOADS_DIR, 'teacher', category)
    : path.join(UPLOADS_DIR, year, category);

  // Guarantee folder exists
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const targetPath = path.join(targetDir, uniqueFileName);

  try {
    // Save file buffer to target path
    fs.writeFileSync(targetPath, req.file.buffer);

    // Save File Record
    const files = readFiles();
    const relativePath = year === 'teacher'
      ? `teacher/${category}/${uniqueFileName}`
      : `${year}/${category}/${uniqueFileName}`;

    const newFile: FileRecord = {
      id: 'file-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      originalName,
      fileName: uniqueFileName,
      relativePath,
      size: req.file.size,
      uploadDate: new Date().toISOString(),
      downloadCount: 0,
      description: (description || '').trim(),
      year,
      category
    };

    files.push(newFile);
    writeFiles(files);

    // Update stats
    const stats = readStats();
    stats.totalFiles = files.length;
    
    // Increment distributions
    stats.yearDistribution[year] = (stats.yearDistribution[year] || 0) + 1;
    stats.categoryDistribution[category] = (stats.categoryDistribution[category] || 0) + 1;
    writeStats(stats);

    res.status(201).json(newFile);
  } catch (err) {
    console.error('Error saving uploaded file:', err);
    res.status(500).json({ error: 'حدث خطأ أثناء حفظ الملف على الخادم' });
  }
});

// 9. Files: Update File Details (Admin only)
app.put('/api/files/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { originalName, description } = req.body;

  const files = readFiles();
  const fileIndex = files.findIndex(f => f.id === id);

  if (fileIndex === -1) {
    return res.status(404).json({ error: 'الملف غير موجود' });
  }

  const file = files[fileIndex];

  if (originalName) {
    // Retain extension
    const currentExt = path.extname(file.originalName);
    const newName = originalName.trim();
    const newExt = path.extname(newName);
    
    file.originalName = newExt ? newName : `${newName}${currentExt}`;
  }
  
  if (description !== undefined) {
    file.description = description.trim();
  }

  files[fileIndex] = file;
  writeFiles(files);

  res.json(file);
});

// 10. Files: Delete File (Admin only)
app.delete('/api/files/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const files = readFiles();
  const fileIndex = files.findIndex(f => f.id === id);

  if (fileIndex === -1) {
    return res.status(404).json({ error: 'الملف غير موجود في السجلات' });
  }

  const file = files[fileIndex];
  const fullFilePath = path.join(UPLOADS_DIR, file.relativePath);

  try {
    // Delete file from disk if it exists
    if (fs.existsSync(fullFilePath)) {
      fs.unlinkSync(fullFilePath);
    }

    // Remove from array
    const filteredFiles = files.filter(f => f.id !== id);
    writeFiles(filteredFiles);

    // Update stats
    const stats = readStats();
    stats.totalFiles = filteredFiles.length;
    
    // Decrement distributions
    if (stats.yearDistribution[file.year] > 0) {
      stats.yearDistribution[file.year]--;
    }
    if (stats.categoryDistribution[file.category] > 0) {
      stats.categoryDistribution[file.category]--;
    }
    writeStats(stats);

    res.json({ success: true, message: 'تم حذف الملف بنجاح من الخادم والسجلات' });
  } catch (err) {
    console.error('Error deleting file:', err);
    res.status(500).json({ error: 'حدث خطأ أثناء حذف الملف من القرص' });
  }
});

// 11. Files: Download File (All authenticated users)
app.get('/api/files/download/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const files = readFiles();
  const file = files.find(f => f.id === id);

  if (!file) {
    return res.status(404).json({ error: 'الملف غير موجود' });
  }

  const filePath = path.join(UPLOADS_DIR, file.relativePath);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'عذراً، الملف غير موجود على القرص الفعلي' });
  }

  // Increment download count
  file.downloadCount++;
  writeFiles(files);

  // Increment in stats
  const stats = readStats();
  stats.totalDownloads++;
  writeStats(stats);

  // Secure download headers + proper UTF-8 file naming support for Arabic names
  const encodedName = encodeURIComponent(file.originalName);
  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodedName}`);
  res.setHeader('Content-Type', 'application/octet-stream');
  
  res.sendFile(filePath);
});

// 12. Stats: Get Platform Statistics
app.get('/api/stats', authenticateToken, (req, res) => {
  const stats = readStats();
  res.json(stats);
});

// 13. Stats: Track Visit
app.post('/api/stats/visit', (req, res) => {
  try {
    const stats = readStats();
    stats.totalVisits++;
    writeStats(stats);
    res.json({ success: true, totalVisits: stats.totalVisits });
  } catch (err) {
    res.status(500).json({ error: 'Error logging visit' });
  }
});

// ==================== VITE MIDDLEWARE SETUP ====================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`منصة أنس التعليمية تعمل الآن على المنفذ ${PORT}`);
  });
}

startServer();
