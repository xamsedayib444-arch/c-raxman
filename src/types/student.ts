export type StudentGender = 'Male' | 'Female';

export type StudentGrade = '1st Year' | '2nd Year' | '3rd Year' | '4th Year';

export interface Student {
  id: number;
  student_id: string;
  full_name: string;
  gender: StudentGender;
  grade: StudentGrade;
  created_at: string;
}

export interface StudentPayload {
  student_id: string;
  full_name: string;
  gender: StudentGender;
  grade: StudentGrade;
}

export interface ApiExchange {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  status: number;
  durationMs: number;
  timestamp: string;
  summary: string;
}

export const GRADE_OPTIONS: StudentGrade[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
];

export const GENDER_OPTIONS: StudentGender[] = ['Male', 'Female'];
