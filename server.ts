import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type Gender = 'Male' | 'Female';
type Grade = '1st Year' | '2nd Year' | '3rd Year' | '4th Year';

interface StudentRecord {
  id: number;
  student_id: string;
  full_name: string;
  gender: Gender;
  grade: Grade;
  created_at: string;
}

const VALID_GENDERS: Gender[] = ['Male', 'Female'];
const VALID_GRADES: Grade[] = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'students.json');

function formatMysqlTimestamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

const DEFAULT_STUDENTS: StudentRecord[] = [
  {
    id: 1,
    student_id: 'S001',
    full_name: 'Ahmed Ali',
    gender: 'Male',
    grade: '4th Year',
    created_at: '2026-09-01 09:15:00',
  },
  {
    id: 2,
    student_id: 'S002',
    full_name: 'Amina Mohamed',
    gender: 'Female',
    grade: '3rd Year',
    created_at: '2026-09-01 09:22:00',
  },
  {
    id: 3,
    student_id: 'S003',
    full_name: 'Hassan Ismail',
    gender: 'Male',
    grade: '2nd Year',
    created_at: '2026-09-01 09:30:00',
  },
  {
    id: 4,
    student_id: 'S004',
    full_name: 'Maryam Yusuf',
    gender: 'Female',
    grade: '1st Year',
    created_at: '2026-09-01 09:45:00',
  },
];

function ensureStore(): StudentRecord[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_STUDENTS, null, 2), 'utf-8');
      return [...DEFAULT_STUDENTS];
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Fallback to default seed if file is unreadable
  }
  return [...DEFAULT_STUDENTS];
}

let students: StudentRecord[] = ensureStore();

function saveStore(next: StudentRecord[]): void {
  students = next;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(students, null, 2), 'utf-8');
  } catch {
    // Ignore disk write error in read-only environments; memory state stays updated
  }
}

const sseClients = new Set<Response>();

function broadcastStudents(): void {
  const payload = `data: ${JSON.stringify({ type: 'snapshot', students })}\n\n`;
  for (const client of sseClients) {
    client.write(payload);
  }
}

function parseIdParam(req: Request): number | null {
  const raw = req.query.id ?? req.params.id;
  if (raw === undefined || raw === null || raw === '') return null;
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return Number.NaN;
  return num;
}

function validateStudentBody(body: Record<string, unknown>): {
  valid: boolean;
  error?: string;
  data?: {
    student_id: string;
    full_name: string;
    gender: Gender;
    grade: Grade;
  };
} {
  const student_id = typeof body.student_id === 'string' ? body.student_id.trim() : '';
  const full_name = typeof body.full_name === 'string' ? body.full_name.trim() : '';
  const gender = typeof body.gender === 'string' ? body.gender.trim() : '';
  const grade = typeof body.grade === 'string' ? body.grade.trim() : '';

  if (!student_id || student_id.length > 20) {
    return { valid: false, error: 'student_id is required and must be at most 20 characters.' };
  }
  if (!full_name || full_name.length > 100) {
    return { valid: false, error: 'full_name is required and must be at most 100 characters.' };
  }
  if (!VALID_GENDERS.includes(gender as Gender)) {
    return { valid: false, error: "gender must be 'Male' or 'Female'." };
  }
  if (!VALID_GRADES.includes(grade as Grade)) {
    return { valid: false, error: "grade must be '1st Year', '2nd Year', '3rd Year', or '4th Year'." };
  }

  return {
    valid: true,
    data: {
      student_id,
      full_name,
      gender: gender as Gender,
      grade: grade as Grade,
    },
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // CORS headers matching PHP REST API requirements for Flutter/Web clients
  app.use('/api', (_req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (_req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  // Real-time SSE stream backing the Flutter StreamBuilder equivalent
  app.get('/api/students-stream', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    sseClients.add(res);
    res.write(`data: ${JSON.stringify({ type: 'snapshot', students })}\n\n`);

    const keepAlive = setInterval(() => {
      res.write(': keepalive\n\n');
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });

  // GET /api/students.php or GET /api/students.php?id=1
  app.get(['/api/students.php', '/api/students'], (req: Request, res: Response) => {
    const id = parseIdParam(req);
    if (id !== null) {
      if (Number.isNaN(id)) {
        res.status(400).json({ error: 'Invalid student id parameter.' });
        return;
      }
      const found = students.find((s) => s.id === id);
      if (!found) {
        res.status(404).json({ error: `Student with id=${id} not found.` });
        return;
      }
      res.json(found);
      return;
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    if (search) {
      const filtered = students.filter(
        (s) =>
          s.student_id.toLowerCase().includes(search) ||
          s.full_name.toLowerCase().includes(search) ||
          s.grade.toLowerCase().includes(search)
      );
      res.json(filtered);
      return;
    }

    res.json(students);
  });

  // POST /api/students.php
  app.post(['/api/students.php', '/api/students'], (req: Request, res: Response) => {
    const validation = validateStudentBody((req.body ?? {}) as Record<string, unknown>);
    if (!validation.valid || !validation.data) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const { student_id, full_name, gender, grade } = validation.data;
    const duplicate = students.some(
      (s) => s.student_id.toLowerCase() === student_id.toLowerCase()
    );
    if (duplicate) {
      res.status(409).json({ error: `Student ID '${student_id}' already exists.` });
      return;
    }

    const nextId = students.reduce((max, s) => (s.id > max ? s.id : max), 0) + 1;
    const created: StudentRecord = {
      id: nextId,
      student_id,
      full_name,
      gender,
      grade,
      created_at: formatMysqlTimestamp(),
    };

    saveStore([...students, created]);
    broadcastStudents();
    res.status(201).json({
      message: 'Student created successfully.',
      student: created,
    });
  });

  // PUT /api/students.php?id=1
  app.put(['/api/students.php', '/api/students', '/api/students/:id'], (req: Request, res: Response) => {
    const id = parseIdParam(req);
    if (id === null || Number.isNaN(id)) {
      res.status(400).json({ error: 'Valid numeric ?id= query parameter is required.' });
      return;
    }

    const index = students.findIndex((s) => s.id === id);
    if (index === -1) {
      res.status(404).json({ error: `Student with id=${id} not found.` });
      return;
    }

    const validation = validateStudentBody((req.body ?? {}) as Record<string, unknown>);
    if (!validation.valid || !validation.data) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const { student_id, full_name, gender, grade } = validation.data;
    const duplicate = students.some(
      (s) => s.id !== id && s.student_id.toLowerCase() === student_id.toLowerCase()
    );
    if (duplicate) {
      res.status(409).json({ error: `Another student already uses Student ID '${student_id}'.` });
      return;
    }

    const updated: StudentRecord = {
      ...students[index],
      student_id,
      full_name,
      gender,
      grade,
    };

    const next = [...students];
    next[index] = updated;
    saveStore(next);
    broadcastStudents();
    res.json({
      message: 'Student updated successfully.',
      student: updated,
    });
  });

  // DELETE /api/students.php?id=1
  app.delete(['/api/students.php', '/api/students', '/api/students/:id'], (req: Request, res: Response) => {
    const id = parseIdParam(req);
    if (id === null || Number.isNaN(id)) {
      res.status(400).json({ error: 'Valid numeric ?id= query parameter is required.' });
      return;
    }

    const existing = students.find((s) => s.id === id);
    if (!existing) {
      res.status(404).json({ error: `Student with id=${id} not found.` });
      return;
    }

    const next = students.filter((s) => s.id !== id);
    saveStore(next);
    broadcastStudents();
    res.json({
      message: 'Student deleted successfully.',
      deleted_id: id,
    });
  });

  // Reset demo data to the 4 assignment seed records
  app.post('/api/students/reset', (_req: Request, res: Response) => {
    saveStore([...DEFAULT_STUDENTS]);
    broadcastStudents();
    res.json({
      message: 'Students table reset to initial 4 records.',
      students,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
