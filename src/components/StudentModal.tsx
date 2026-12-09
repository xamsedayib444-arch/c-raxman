import { useEffect, useState } from 'react';
import { Pencil, Save, X } from 'lucide-react';
import {
  GENDER_OPTIONS,
  GRADE_OPTIONS,
  type Student,
  type StudentGender,
  type StudentGrade,
  type StudentPayload,
} from '../types/student';

interface StudentFormModalProps {
  open: boolean;
  editingStudent: Student | null;
  suggestedNextId: string;
  onClose: () => void;
  onSubmit: (payload: StudentPayload, editingId?: number) => Promise<{ ok: boolean; error?: string }>;
}

export function StudentFormModal({
  open,
  editingStudent,
  suggestedNextId,
  onClose,
  onSubmit,
}: StudentFormModalProps) {
  const [studentId, setStudentId] = useState('');
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState<StudentGender>('Male');
  const [grade, setGrade] = useState<StudentGrade>('1st Year');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingStudent) {
      setStudentId(editingStudent.student_id);
      setFullName(editingStudent.full_name);
      setGender(editingStudent.gender);
      setGrade(editingStudent.grade);
    } else {
      setStudentId(suggestedNextId);
      setFullName('');
      setGender('Male');
      setGrade('1st Year');
    }
    setError(null);
  }, [open, editingStudent, suggestedNextId]);

  if (!open) return null;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim() || !fullName.trim()) {
      setError('Both Student ID and Full Name are required.');
      return;
    }
    setSubmitting(true);
    setError(null);
    const result = await onSubmit(
      {
        student_id: studentId.trim(),
        full_name: fullName.trim(),
        gender,
        grade,
      },
      editingStudent?.id
    );
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error || 'Could not save student.');
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="student-modal-title" className="text-lg font-semibold text-slate-900">
            {editingStudent ? 'Edit Student' : 'Add Student'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="modal-student-id" className="block text-sm font-medium text-slate-700 mb-1.5">
              Student ID
            </label>
            <input
              id="modal-student-id"
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="e.g. S005"
              maxLength={20}
              required
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0D63D6]"
            />
          </div>

          <div>
            <label htmlFor="modal-full-name" className="block text-sm font-medium text-slate-700 mb-1.5">
              Full Name
            </label>
            <input
              id="modal-full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Halima Warsame"
              maxLength={100}
              required
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0D63D6]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="modal-gender" className="block text-sm font-medium text-slate-700 mb-1.5">
                Gender
              </label>
              <select
                id="modal-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as StudentGender)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0D63D6]"
              >
                {GENDER_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="modal-grade" className="block text-sm font-medium text-slate-700 mb-1.5">
                Grade / Year
              </label>
              <select
                id="modal-grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value as StudentGrade)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0D63D6]"
              >
                {GRADE_OPTIONS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-10 px-5 rounded-lg bg-[#0D63D6] hover:bg-[#0B53B8] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              {editingStudent ? <Pencil className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span>{submitting ? 'Saving...' : editingStudent ? 'Update' : 'Save'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
