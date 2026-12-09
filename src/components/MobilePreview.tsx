import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  GraduationCap,
  Menu,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  User,
  Users,
  Wifi,
  BatteryCharging,
  Signal,
  X,
} from 'lucide-react';
import {
  GENDER_OPTIONS,
  GRADE_OPTIONS,
  type Student,
  type StudentGender,
  type StudentGrade,
  type StudentPayload,
} from '../types/student';
import { StudentAvatar } from './StudentAvatar';

interface MobilePreviewProps {
  students: Student[];
  loading: boolean;
  onCreate: (payload: StudentPayload) => Promise<{ ok: boolean; error?: string }>;
  onUpdate: (id: number, payload: StudentPayload) => Promise<{ ok: boolean; error?: string }>;
  onDelete: (id: number, label?: string) => Promise<{ ok: boolean; error?: string }>;
  onReset: () => Promise<void>;
}

type PhoneScreen =
  | { name: 'list' }
  | { name: 'add' }
  | { name: 'edit'; student: Student };

export function MobilePreview({
  students,
  loading,
  onCreate,
  onUpdate,
  onDelete,
  onReset,
}: MobilePreviewProps) {
  const [screen, setScreen] = useState<PhoneScreen>({ name: 'list' });
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState<StudentGrade | 'All'>('All');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // Form state for Add / Edit screens
  const [studentIdInput, setStudentIdInput] = useState('');
  const [fullNameInput, setFullNameInput] = useState('');
  const [genderInput, setGenderInput] = useState<StudentGender>('Male');
  const [gradeInput, setGradeInput] = useState<StudentGrade>('1st Year');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const openAddScreen = () => {
    const nextNum = students.length + 1;
    setStudentIdInput(`S${String(nextNum).padStart(3, '0')}`);
    setFullNameInput('');
    setGenderInput('Male');
    setGradeInput('1st Year');
    setFormError(null);
    setScreen({ name: 'add' });
  };

  const openEditScreen = (student: Student) => {
    setStudentIdInput(student.student_id);
    setFullNameInput(student.full_name);
    setGenderInput(student.gender);
    setGradeInput(student.grade);
    setFormError(null);
    setScreen({ name: 'edit', student });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentIdInput.trim() || !fullNameInput.trim()) {
      setFormError('Student ID and Full Name are required.');
      return;
    }
    setSubmitting(true);
    setFormError(null);

    const payload: StudentPayload = {
      student_id: studentIdInput.trim(),
      full_name: fullNameInput.trim(),
      gender: genderInput,
      grade: gradeInput,
    };

    const result =
      screen.name === 'edit'
        ? await onUpdate(screen.student.id, payload)
        : await onCreate(payload);

    setSubmitting(false);
    if (!result.ok) {
      setFormError(result.error || 'Operation failed');
      return;
    }
    setScreen({ name: 'list' });
  };

  const filteredStudents = students.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.student_id.toLowerCase().includes(q) ||
      s.full_name.toLowerCase().includes(q) ||
      s.grade.toLowerCase().includes(q);
    const matchesGrade = gradeFilter === 'All' || s.grade === gradeFilter;
    return matchesSearch && matchesGrade;
  });

  return (
    <div className="flex flex-col items-center">
      {/* Smartphone bezel frame */}
      <div className="relative w-full max-w-[356px] rounded-[36px] bg-slate-900 p-2.5 shadow-xl border border-slate-800">
        {/* Speaker notch */}
        <div className="absolute top-3.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-700" />
        </div>

        {/* Phone Screen */}
        <div className="relative h-[640px] w-full overflow-hidden rounded-[28px] bg-[#F1F5F9] flex flex-col">
          {/* Android Status Bar */}
          <div className="flex items-center justify-between bg-[#0B53B8] px-5 pt-2.5 pb-1 text-[11px] font-medium text-white/95 tabular-nums shrink-0">
            <span>10:39</span>
            <div className="flex items-center gap-1.5">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <BatteryCharging className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Flutter AppBar */}
          {screen.name === 'list' ? (
            <div className="flex items-center justify-between bg-[#0D63D6] px-4 py-3 text-white shadow-sm shrink-0">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setDrawerOpen((v) => !v)}
                  aria-label="Open grade filter drawer"
                  className="p-1.5 -ml-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <span className="text-[17px] font-semibold tracking-tight font-display">
                  Students
                </span>
              </div>
              <button
                type="button"
                onClick={openAddScreen}
                aria-label="Add student on phone"
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Plus className="w-5 h-5 text-white" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 bg-[#0D63D6] px-4 py-3 text-white shadow-sm shrink-0">
              <button
                type="button"
                onClick={() => setScreen({ name: 'list' })}
                aria-label="Back to students list"
                className="p-1.5 -ml-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <span className="text-[17px] font-semibold tracking-tight font-display">
                {screen.name === 'add' ? 'Add Student' : 'Edit Student'}
              </span>
            </div>
          )}

          {/* Drawer overlay inside phone */}
          {drawerOpen && screen.name === 'list' && (
            <div className="absolute inset-0 top-[68px] z-20 flex">
              <div className="w-56 bg-white h-full shadow-xl border-r border-slate-200 p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500">
                      Filter by Grade
                    </span>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-1">
                    {(['All', ...GRADE_OPTIONS] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          setGradeFilter(g);
                          setDrawerOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                          gradeFilter === g
                            ? 'bg-[#0D63D6] text-white'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {g === 'All' ? 'All Students' : g}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await onReset();
                    setGradeFilter('All');
                    setDrawerOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Sample Data</span>
                </button>
              </div>
              <div
                onClick={() => setDrawerOpen(false)}
                className="flex-1 bg-slate-900/35"
              />
            </div>
          )}

          {/* Screen Content */}
          {screen.name === 'list' ? (
            <div className="flex-1 flex flex-col min-h-0 p-3">
              {/* Search bar */}
              <div className="relative mb-3 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search students..."
                  aria-label="Search students in mobile preview"
                  className="w-full h-10 pl-9 pr-3 rounded-lg bg-white border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0D63D6]"
                />
              </div>

              {gradeFilter !== 'All' && (
                <div className="flex items-center justify-between mb-2 px-1 text-xs text-slate-600">
                  <span>Showing: {gradeFilter}</span>
                  <button
                    type="button"
                    onClick={() => setGradeFilter('All')}
                    className="text-[#0D63D6] font-medium hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}

              {/* StreamBuilder ListView */}
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-48 text-slate-500 text-sm gap-2">
                    <div className="w-6 h-6 border-2 border-[#0D63D6] border-t-transparent rounded-full animate-spin" />
                    <span>Waiting for StreamBuilder...</span>
                  </div>
                ) : filteredStudents.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200 p-6 text-center mt-4">
                    <p className="text-sm font-medium text-slate-800 mb-1">
                      No students found
                    </p>
                    <p className="text-xs text-slate-500 mb-3">
                      Add a new student or clear your search filter.
                    </p>
                    <button
                      type="button"
                      onClick={openAddScreen}
                      className="px-3.5 py-2 rounded-lg bg-[#0D63D6] text-white text-xs font-medium cursor-pointer"
                    >
                      Add Student
                    </button>
                  </div>
                ) : (
                  filteredStudents.map((student) => {
                    const confirming = confirmDeleteId === student.id;
                    return (
                      <div
                        key={student.id}
                        className="bg-white rounded-xl border border-slate-200/90 px-3 py-2.5 shadow-2xs"
                      >
                        <div className="flex items-center gap-3">
                          <StudentAvatar
                            gender={student.gender}
                            name={student.full_name}
                            size={38}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-semibold text-slate-900 truncate tabular-nums">
                              {student.student_id} &ndash; {student.full_name}
                            </p>
                            <p className="text-[11.5px] text-slate-500 truncate">
                              Grade: {student.grade}
                            </p>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditScreen(student)}
                              aria-label={`Edit ${student.full_name}`}
                              className="p-2 text-slate-500 hover:text-[#0D63D6] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDeleteId(confirming ? null : student.id)
                              }
                              aria-label={`Delete ${student.full_name}`}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        {confirming && (
                          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                            <span className="text-slate-600">Remove student?</span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1 text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await onDelete(student.id, student.student_id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2.5 py-1 bg-red-600 text-white rounded font-medium cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            /* Add / Edit Student Form Screen */
            <form
              onSubmit={handleSubmit}
              className="flex-1 flex flex-col justify-between p-4 bg-[#F8FAFC]"
            >
              <div className="space-y-4">
                {formError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5 ml-8">
                    Student ID
                  </label>
                  <div className="flex items-center gap-3">
                    <BadgeCheck className="w-5 h-5 text-slate-600 shrink-0" />
                    <input
                      type="text"
                      value={studentIdInput}
                      onChange={(e) => setStudentIdInput(e.target.value)}
                      placeholder="e.g. S005"
                      maxLength={20}
                      className="w-full h-11 px-3 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0D63D6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5 ml-8">
                    Full Name
                  </label>
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-slate-600 shrink-0" />
                    <input
                      type="text"
                      value={fullNameInput}
                      onChange={(e) => setFullNameInput(e.target.value)}
                      placeholder="e.g. Omar Farah"
                      maxLength={100}
                      className="w-full h-11 px-3 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0D63D6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5 ml-8">
                    Gender
                  </label>
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-slate-600 shrink-0" />
                    <select
                      value={genderInput}
                      onChange={(e) => setGenderInput(e.target.value as StudentGender)}
                      className="w-full h-11 px-3 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0D63D6]"
                    >
                      {GENDER_OPTIONS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5 ml-8">
                    Grade / Year
                  </label>
                  <div className="flex items-center gap-3">
                    <GraduationCap className="w-5 h-5 text-slate-600 shrink-0" />
                    <select
                      value={gradeInput}
                      onChange={(e) => setGradeInput(e.target.value as StudentGrade)}
                      className="w-full h-11 px-3 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0D63D6]"
                    >
                      {GRADE_OPTIONS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-lg bg-[#0D63D6] hover:bg-[#0B53B8] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                {screen.name === 'edit' ? (
                  <Pencil className="w-4 h-4" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>
                  {submitting
                    ? 'Saving...'
                    : screen.name === 'edit'
                      ? 'Update'
                      : 'Save'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-500 text-center">
        Interactive Flutter UI synced via live stream to <code className="font-mono text-slate-700">/api/students.php</code>
      </p>
    </div>
  );
}
