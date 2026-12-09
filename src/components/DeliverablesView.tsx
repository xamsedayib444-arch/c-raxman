import { useState } from 'react';
import { Check, Copy, Download, FolderArchive } from 'lucide-react';
import {
  ANDROID_PROJECT_ENTRIES,
  DELIVERABLE_FILES,
} from '../data/assignmentDeliverables';
import { createZipBlob } from '../utils/zipBuilder';

export function DeliverablesView() {
  const [activeFileId, setActiveFileId] = useState<string>(DELIVERABLE_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile =
    DELIVERABLE_FILES.find((f) => f.id === activeFileId) || DELIVERABLE_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedId(activeFile.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard error
    }
  };

  const handleDownload = (filename: string, content: string) => {
    const cleanName = filename.split('/').pop() || filename;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = cleanName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadAndroidZip = () => {
    const zipBlob = createZipBlob(ANDROID_PROJECT_ENTRIES);
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'flutter_student_app.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Architecture & Requirements Summary */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-1">
              Assignment Deliverables &amp; Android Flutter Project
            </h2>
            <p className="text-sm text-slate-600">
              Download the complete Flutter + Android Studio project (<code className="font-mono text-xs text-slate-800">flutter_student_app.zip</code>) or inspect individual deliverable files below.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadAndroidZip}
            className="h-10 px-4 rounded-lg bg-[#0D63D6] hover:bg-[#0B53B8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FolderArchive className="w-4 h-4" />
            <span>Download Android Project (.zip)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {DELIVERABLE_FILES.map((file, idx) => {
            const selected = file.id === activeFile.id;
            return (
              <button
                key={file.id}
                type="button"
                onClick={() => setActiveFileId(file.id)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#0D63D6] bg-blue-50/40'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <p className="text-xs font-medium text-slate-500 tabular-nums mb-1">
                  0{idx + 1}. Deliverable
                </p>
                <p className="font-mono text-sm font-semibold text-slate-900 truncate">
                  {file.filename}
                </p>
                <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                  {file.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Code Viewer */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-sm font-semibold text-slate-900">
              {activeFile.filename}
            </p>
            <p className="text-xs text-slate-500">{activeFile.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="h-9 px-3.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copiedId === activeFile.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleDownload(activeFile.filename, activeFile.content)}
              className="h-9 px-3.5 rounded-lg bg-[#0D63D6] hover:bg-[#0B53B8] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>
        <pre className="bg-slate-950 text-slate-100 p-5 text-xs font-mono overflow-auto max-h-[540px] leading-relaxed">
          {activeFile.content}
        </pre>
      </div>
    </div>
  );
}
