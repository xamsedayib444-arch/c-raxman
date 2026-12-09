import { useMemo, useState } from 'react';
import { Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import {
  GENDER_OPTIONS,
  GRADE_OPTIONS,
  type ApiExchange,
  type Student,
  type StudentGender,
  type StudentGrade,
} from '../types/student';
import { StudentAvatar } from './StudentAvatar';

interface StudentDirectoryProps {
  students: Student[];
  loading: boolean;
  error: string | null;
  exchanges: ApiExchange[];
  onAddClick: () => void;
  onEditClick: (student: Student) => void;
  onDelete: (id: number, label?: string) => Promise<{ ok: boolean; error?: string }>;
  onReset: () => Promise<void>;
}

export function StudentDirectory({
  students,
  loading,
  error,
  exchanges,
  onAddClick,
  onEditClick,
  onDelete,
  onReset,
}: StudentDirectoryProps) {
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState<StudentGrade | 'All'>('All');
  const [genderFilter, setGenderFilter] = useState<StudentGender | 'All'>('All');
  const [pendingDelete, setPendingDelete] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchesSearch =
        !q ||
        s.student_id.toLowerCase().includes(q) ||
        s.full_name.toLowerCase().includes(q) ||
        s.grade.toLowerCase().includes(q);
      const matchesGrade = gradeFilter === 'All' || s.grade === gradeFilter;
      const matchesGender = genderFilter === 'All' || s.gender === genderFilter;
      return matchesSearch && matchesGrade && matchesGender;
    });
  }, [students, search, gradeFilter, genderFilter]);

  const counts = useMemo(() => {
    const male = students.filter((s) => s.gender === 'Male').length;
    const female = students.filter((s) => s.gender === 'Female').length;
    return { total: students.length, male, female };
  }, [students]);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    await onDelete(pendingDelete.id, pendingDelete.student_id);
    setDeleting(false);
    setPendingDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Unboxed Summary Strip */}
      <div className="bg-white rounded-xl border border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs text-slate-500">Enrolled Students</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums font-display">
              {counts.total}
            </p>
          </div>
          <div className="h-8 w-px bg-slate-200 hidden sm:block" />
          <div>
            <p className="text-xs text-slate-500">Gender Split</p>
            <p className="text-sm font-medium text-slate-800 tabular-nums mt-1">
              {counts.male} Male <span className="text-slate-300 mx-1">&middot;</span> {counts.female} Female
            </p>
          </div>
          <div className="h-8 w-px bg-slate-200 hidden sm:block" />
          <div>
            <p className="text-xs text-slate-500">REST Endpoint</p>
            <p className="text-sm font-mono text-slate-800 mt-1">
              /api/students.php
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="h-9 px-3 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Seed Data</span>
        </button>
      </div>

      {/* Directory Table Container */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Search and Segmented Filters */}
        <div className="p-4 border-b border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Student ID, name, or grade..."
              aria-label="Search students table"
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0D63D6]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
              {(['All', ...GRADE_OPTIONS] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGradeFilter(g)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    gradeFilter === g
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['All', ...GENDER_OPTIONS] as const).map((gen) => (
                <button
                  key={gen}
                  type="button"
                  onClick={() => setGenderFilter(gen)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    genderFilter === gen
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {gen}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table Body */}
        {error ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-red-700 mb-1">Could not load students</p>
            <p className="text-xs text-slate-500">{error}</p>
          </div>
        ) : loading ? (
          <div className="divide-y divide-slate-100">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="px-5 py-3.5 flex items-center gap-4">
                <div className="w-9 h-9 rounded-full bg-slate-100" />
                <div className="flex-1 h-4 bg-slate-100 rounded max-w-xs" />
                <div className="w-20 h-4 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-slate-900 mb-1">
              No matching student records
            </p>
            <p className="text-xs text-slate-500 mb-4">
              {students.length === 0
                ? 'The students table is currently empty. Add your first student record.'
                : 'Try adjusting your search query or clearing the grade/gender filter.'}
            </p>
            <button
              type="button"
              onClick={onAddClick}
              className="h-9 px-4 rounded-lg bg-[#0D63D6] hover:bg-[#0B53B8] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Student</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-3">ID</th>
                  <th className="py-3 px-3">Student</th>
                  <th className="py-3 px-3">Gender</th>
                  <th className="py-3 px-3">Grade / Year</th>
                  <th className="py-3 px-3 hidden sm:table-cell">Created</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3 pl-5 pr-3 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      #{student.id}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <StudentAvatar
                          gender={student.gender}
                          name={student.full_name}
                          size={34}
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">
                            {student.full_name}
                          </p>
                          <p className="text-xs font-mono text-slate-500 tabular-nums">
                            {student.student_id}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                      {student.gender}
                    </td>
                    <td className="py-3 px-3 text-slate-700 whitespace-nowrap tabular-nums">
                      {student.grade}
                    </td>
                    <td className="py-3 px-3 text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap hidden sm:table-cell">
                      {student.created_at}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditClick(student)}
                          aria-label={`Edit ${student.full_name}`}
                          className="h-9 px-2.5 rounded-lg text-slate-600 hover:text-[#0D63D6] hover:bg-slate-100 inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span className="hidden md:inline">Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(student)}
                          aria-label={`Delete ${student.full_name}`}
                          className="h-9 px-2.5 rounded-lg text-red-600 hover:bg-red-50 inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="hidden md:inline">Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent HTTP Requests Log */}
      {exchanges.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Recent REST API Activity
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">
              {exchanges.length} requests
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {exchanges.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="px-5 py-2.5 flex items-center justify-between gap-4 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-mono font-semibold w-14 shrink-0 ${
                      item.method === 'GET'
                        ? 'text-emerald-700'
                        : item.method === 'POST'
                          ? 'text-amber-700'
                          : item.method === 'PUT'
                            ? 'text-[#0D63D6]'
                            : 'text-red-600'
                    }`}
                  >
                    {item.method}
                  </span>
                  <span className="font-mono text-slate-700 truncate">
                    {item.endpoint}
                  </span>
                  <span className="text-slate-500 hidden sm:inline truncate">
                    &middot; {item.summary}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono text-slate-500 tabular-nums shrink-0">
                  <span>{item.status}</span>
                  <span>{item.durationMs}ms</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 shadow-xl p-6">
            <h2 id="delete-modal-title" className="text-base font-semibold text-slate-900 mb-2">
              Delete Student Record
            </h2>
            <p className="text-sm text-slate-600 mb-5">
              Remove <span className="font-semibold text-slate-900">{pendingDelete.student_id} &ndash; {pendingDelete.full_name}</span> from the students table? This triggers <code className="font-mono text-xs text-slate-800">DELETE /api/students.php?id={pendingDelete.id}</code>.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="h-9 px-4 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="h-9 px-4 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
