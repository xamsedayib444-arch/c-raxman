import { useMemo, useState } from 'react';
import { Check, Copy, Play } from 'lucide-react';
import { generateQuicktypeDartFromJson } from '../data/assignmentDeliverables';
import type { ApiExchange, Student } from '../types/student';

interface ApiTesterViewProps {
  students: Student[];
  onRefresh: () => Promise<void>;
  onRecordExchange: (exchange: Omit<ApiExchange, 'id' | 'timestamp'>) => void;
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface EndpointPreset {
  id: string;
  method: HttpMethod;
  path: string;
  label: string;
  needsId: boolean;
  hasBody: boolean;
  defaultBody?: string;
}

const ENDPOINTS: EndpointPreset[] = [
  {
    id: 'get-all',
    method: 'GET',
    path: '/api/students.php',
    label: 'Get all students',
    needsId: false,
    hasBody: false,
  },
  {
    id: 'get-one',
    method: 'GET',
    path: '/api/students.php?id=1',
    label: 'Get one student',
    needsId: true,
    hasBody: false,
  },
  {
    id: 'create',
    method: 'POST',
    path: '/api/students.php',
    label: 'Add new student',
    needsId: false,
    hasBody: true,
    defaultBody: JSON.stringify(
      {
        student_id: 'S005',
        full_name: 'Abdirahman Warsame',
        gender: 'Male',
        grade: '2nd Year',
      },
      null,
      2
    ),
  },
  {
    id: 'update',
    method: 'PUT',
    path: '/api/students.php?id=1',
    label: 'Update student',
    needsId: true,
    hasBody: true,
    defaultBody: JSON.stringify(
      {
        student_id: 'S001',
        full_name: 'Ahmed Ali',
        gender: 'Male',
        grade: '4th Year',
      },
      null,
      2
    ),
  },
  {
    id: 'delete',
    method: 'DELETE',
    path: '/api/students.php?id=1',
    label: 'Delete student',
    needsId: true,
    hasBody: false,
  },
];

export function ApiTesterView({
  students,
  onRefresh,
  onRecordExchange,
}: ApiTesterViewProps) {
  const [selectedId, setSelectedId] = useState<string>('get-all');
  const [targetRecordId, setTargetRecordId] = useState<string>('1');
  const [requestBody, setRequestBody] = useState<string>(
    ENDPOINTS[2].defaultBody || ''
  );
  const [responseStatus, setResponseStatus] = useState<number | null>(200);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [responseJson, setResponseJson] = useState<string>(() =>
    JSON.stringify(students, null, 2)
  );
  const [sending, setSending] = useState(false);
  const [copiedDart, setCopiedDart] = useState(false);

  const activePreset =
    ENDPOINTS.find((ep) => ep.id === selectedId) || ENDPOINTS[0];

  const resolvedUrl = activePreset.needsId
    ? `/api/students.php?id=${encodeURIComponent(targetRecordId.trim() || '1')}`
    : '/api/students.php';

  const handleSelectPreset = (preset: EndpointPreset) => {
    setSelectedId(preset.id);
    if (preset.hasBody && preset.defaultBody) {
      if (preset.method === 'POST') {
        const nextNum = students.length + 1;
        setRequestBody(
          JSON.stringify(
            {
              student_id: `S${String(nextNum).padStart(3, '0')}`,
              full_name: 'Khadija Omar',
              gender: 'Female',
              grade: '1st Year',
            },
            null,
            2
          )
        );
      } else {
        const first = students[0];
        setRequestBody(
          first
            ? JSON.stringify(
                {
                  student_id: first.student_id,
                  full_name: first.full_name,
                  gender: first.gender,
                  grade: first.grade,
                },
                null,
                2
              )
            : preset.defaultBody
        );
      }
    }
  };

  const sendRequest = async () => {
    setSending(true);
    const started = performance.now();
    try {
      const options: RequestInit = {
        method: activePreset.method,
      };
      if (activePreset.hasBody) {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = requestBody;
      }

      const res = await fetch(resolvedUrl, options);
      const durationMs = Math.round(performance.now() - started);
      const text = await res.text();
      let formatted = text;
      try {
        formatted = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // leave plain text if non-JSON
      }

      setResponseStatus(res.status);
      setResponseTime(durationMs);
      setResponseJson(formatted);
      onRecordExchange({
        method: activePreset.method,
        endpoint: resolvedUrl,
        status: res.status,
        durationMs,
        summary: activePreset.label,
      });

      if (activePreset.method !== 'GET') {
        await onRefresh();
      }
    } catch (err) {
      setResponseStatus(0);
      setResponseJson(
        JSON.stringify(
          { error: err instanceof Error ? err.message : 'Request failed' },
          null,
          2
        )
      );
    } finally {
      setSending(false);
    }
  };

  const generatedDart = useMemo(
    () => generateQuicktypeDartFromJson(responseJson),
    [responseJson]
  );

  const handleCopyDart = async () => {
    try {
      await navigator.clipboard.writeText(generatedDart);
      setCopiedDart(true);
      setTimeout(() => setCopiedDart(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const methodColor = (method: HttpMethod) => {
    switch (method) {
      case 'GET':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'POST':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'PUT':
        return 'bg-blue-50 text-[#0D63D6] border-blue-200';
      case 'DELETE':
        return 'bg-red-50 text-red-700 border-red-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Endpoint Selector Table + Runner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Assignment Endpoints List */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              PHP REST API Endpoints
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select an endpoint from the assignment specification to execute a live request.
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {ENDPOINTS.map((ep) => {
              const active = ep.id === selectedId;
              return (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => handleSelectPreset(ep)}
                  className={`w-full px-5 py-3.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    active ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`inline-flex items-center justify-center w-16 py-1 rounded-md border text-[11px] font-mono font-semibold shrink-0 ${methodColor(
                        ep.method
                      )}`}
                    >
                      {ep.method}
                    </span>
                    <span className="font-mono text-xs text-slate-800 truncate">
                      {ep.path.replace('/api/', 'api/')}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 shrink-0">
                    {ep.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Request Builder */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1 flex items-center gap-2 h-11 px-3 rounded-lg border border-slate-200 bg-slate-50">
              <span
                className={`px-2 py-0.5 rounded text-xs font-mono font-semibold border ${methodColor(
                  activePreset.method
                )}`}
              >
                {activePreset.method}
              </span>
              <code className="font-mono text-xs sm:text-sm text-slate-800 truncate">
                {resolvedUrl}
              </code>
            </div>

            {activePreset.needsId && (
              <div className="flex items-center gap-2 shrink-0">
                <label
                  htmlFor="endpoint-id-input"
                  className="text-xs font-medium text-slate-600"
                >
                  id=
                </label>
                <input
                  id="endpoint-id-input"
                  type="number"
                  min={1}
                  value={targetRecordId}
                  onChange={(e) => setTargetRecordId(e.target.value)}
                  className="w-20 h-11 px-3 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#0D63D6]"
                />
              </div>
            )}

            <button
              type="button"
              disabled={sending}
              onClick={sendRequest}
              className="h-11 px-5 rounded-lg bg-[#0D63D6] hover:bg-[#0B53B8] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{sending ? 'Sending...' : 'Send Request'}</span>
            </button>
          </div>

          {activePreset.hasBody && (
            <div>
              <label
                htmlFor="json-request-body"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Request JSON Body
              </label>
              <textarea
                id="json-request-body"
                rows={7}
                value={requestBody}
                onChange={(e) => setRequestBody(e.target.value)}
                spellCheck={false}
                className="w-full rounded-lg border border-slate-300 bg-slate-950 text-slate-100 font-mono text-xs p-3.5 focus:outline-none focus:border-[#0D63D6]"
              />
            </div>
          )}

          {!activePreset.hasBody && (
            <p className="text-xs text-slate-500">
              Click <span className="font-semibold text-slate-700">Send Request</span> to execute a real <code className="font-mono">{activePreset.method}</code> call against the running backend and inspect the JSON response below.
            </p>
          )}
        </div>
      </div>

      {/* Live JSON Response + Quicktype Dart Generator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                JSON API Response
              </h3>
              <p className="text-xs text-slate-500">
                Paste this JSON into Quicktype to generate your Dart model
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
              {responseStatus !== null && (
                <span
                  className={
                    responseStatus >= 200 && responseStatus < 300
                      ? 'text-emerald-700 font-semibold'
                      : 'text-red-600 font-semibold'
                  }
                >
                  HTTP {responseStatus}
                </span>
              )}
              {responseTime !== null && (
                <span className="text-slate-500">{responseTime}ms</span>
              )}
            </div>
          </div>
          <pre className="flex-1 bg-slate-950 text-slate-100 p-4 text-xs font-mono overflow-auto max-h-[420px]">
            {responseJson}
          </pre>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Quicktype Dart Model (student.dart)
              </h3>
              <p className="text-xs text-slate-500">
                Auto-generated from the live JSON payload on the left
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyDart}
              className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedDart ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Dart</span>
                </>
              )}
            </button>
          </div>
          <pre className="flex-1 bg-slate-950 text-sky-100 p-4 text-xs font-mono overflow-auto max-h-[420px]">
            {generatedDart}
          </pre>
        </div>
      </div>
    </div>
  );
}
