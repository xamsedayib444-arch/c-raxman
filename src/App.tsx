import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { ApiTesterView } from './components/ApiTesterView';
import { DeliverablesView } from './components/DeliverablesView';
import { MobilePreview } from './components/MobilePreview';
import { StudentDirectory } from './components/StudentDirectory';
import { StudentFormModal } from './components/StudentModal';
import { useStudentsStream } from './hooks/useStudentsStream';
import type { Student, StudentPayload } from './types/student';

type WorkspaceTab = 'directory' | 'api' | 'code';

export default function App() {
  const {
    students,
    loading,
    error,
    exchanges,
    refreshStudents,
    createStudent,
    updateStudent,
    deleteStudent,
    resetStudents,
    recordExchange,
  } = useStudentsStream();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('directory');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const suggestedNextId = useMemo(() => {
    const maxNum = students.reduce((max, s) => {
      const match = /^S(\d+)$/i.exec(s.student_id.trim());
      if (!match) return max;
      const num = Number(match[1]);
      return num > max ? num : max;
    }, 0);
    return `S${String(Math.max(maxNum + 1, students.length + 1)).padStart(3, '0')}`;
  }, [students]);

  const openAddModal = () => {
    setEditingStudent(null);
    setModalOpen(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setModalOpen(true);
  };

  const handleModalSubmit = async (
    payload: StudentPayload,
    editingId?: number
  ) => {
    if (editingId !== undefined) {
      return updateStudent(editingId, payload);
    }
    return createStudent(payload);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-slate-900">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('directory');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0"
          >
            StudentCRUD
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveTab('directory')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'directory'
                  ? 'border-[#0D63D6] text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Directory
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('api')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'api'
                  ? 'border-[#0D63D6] text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              API Tester
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'code'
                  ? 'border-[#0D63D6] text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Source Code
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={openAddModal}
              className="h-10 px-4 rounded-lg bg-[#0D63D6] hover:bg-[#0B53B8] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Student</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Secondary Tab Bar (non-sticky to keep mobile sticky cap <= 15%) */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('directory')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'directory'
              ? 'bg-[#0D63D6] text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Directory
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('api')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'api'
              ? 'bg-[#0D63D6] text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          API Tester
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('code')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'code'
              ? 'bg-[#0D63D6] text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Source Code
        </button>
      </div>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-7">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Student Management &amp; API Integration
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
            Full CRUD application implementing the Flutter, PHP, and MySQL assignment specification with real-time stream updates, live REST testing, and Quicktype Dart model generation.
          </p>
        </div>

        {activeTab === 'directory' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 xl:col-span-8 min-w-0">
              <StudentDirectory
                students={students}
                loading={loading}
                error={error}
                exchanges={exchanges}
                onAddClick={openAddModal}
                onEditClick={openEditModal}
                onDelete={deleteStudent}
                onReset={resetStudents}
              />
            </div>
            <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
              <MobilePreview
                students={students}
                loading={loading}
                onCreate={createStudent}
                onUpdate={updateStudent}
                onDelete={deleteStudent}
                onReset={resetStudents}
              />
            </div>
          </div>
        )}

        {activeTab === 'api' && (
          <ApiTesterView
            students={students}
            onRefresh={refreshStudents}
            onRecordExchange={recordExchange}
          />
        )}

        {activeTab === 'code' && <DeliverablesView />}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>university_db &middot; students table CRUD</span>
          <span>Flutter + PHP REST API + MySQL Assignment</span>
        </div>
      </footer>

      <StudentFormModal
        open={modalOpen}
        editingStudent={editingStudent}
        suggestedNextId={suggestedNextId}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
      />
    </div>
  );
}
