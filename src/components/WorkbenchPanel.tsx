import React, { useState } from 'react';
import {
  Play,
  RotateCcw,
  Send,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Edit3,
  Copy,
  Check,
} from 'lucide-react';
import { HttpMethod, LabMode, RequestLogEntry, SongRecord } from '../types/album';
import { buildSingleRequestSnippet } from '../utils/pythonGenerator';

interface WorkbenchPanelProps {
  mode: LabMode;
  onModeChange: (mode: LabMode) => void;
  apiEndpoint: string;
  onApiEndpointChange: (url: string) => void;
  songs: SongRecord[];
  onResetSimulator: () => void;
  onExecuteRequest: (params: {
    method: HttpMethod;
    targetId: string;
    name: string;
    rate: string;
    note?: string;
  }) => Promise<RequestLogEntry>;
  onRunSequence: () => Promise<void>;
  logs: RequestLogEntry[];
  isRunning: boolean;
  liveError: string | null;
}

const METHOD_STYLES: Record<HttpMethod, { active: string; text: string }> = {
  GET: {
    active: 'bg-blue-600 text-white',
    text: 'text-blue-700',
  },
  POST: {
    active: 'bg-emerald-600 text-white',
    text: 'text-emerald-700',
  },
  PUT: {
    active: 'bg-amber-600 text-white',
    text: 'text-amber-700',
  },
  DELETE: {
    active: 'bg-red-600 text-white',
    text: 'text-red-700',
  },
};

export const WorkbenchPanel: React.FC<WorkbenchPanelProps> = ({
  mode,
  onModeChange,
  apiEndpoint,
  onApiEndpointChange,
  songs,
  onResetSimulator,
  onExecuteRequest,
  onRunSequence,
  logs,
  isRunning,
  liveError,
}) => {
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [targetId, setTargetId] = useState<string>('');
  const [songName, setSongName] = useState<string>('I Wonder');
  const [songRate, setSongRate] = useState<string>('9');
  const [rightTab, setRightTab] = useState<'data' | 'response'>('data');
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const latestLog = logs[0] || null;
  const requiresId = method === 'PUT' || method === 'DELETE';
  const showsBody = method === 'POST' || method === 'PUT';

  const effectiveBaseUrl =
    mode === 'live'
      ? apiEndpoint.trim() || 'https://<your-id>.mockapi.io/Album'
      : 'https://simulator.local/api/v1/Album';

  const resolvedUrl =
    targetId.trim() && (method === 'GET' || method === 'PUT' || method === 'DELETE')
      ? `${effectiveBaseUrl.replace(/\/+$/, '')}/${targetId.trim()}`
      : effectiveBaseUrl.replace(/\/+$/, '');

  const handleMethodSelect = (nextMethod: HttpMethod) => {
    setMethod(nextMethod);
    if ((nextMethod === 'PUT' || nextMethod === 'DELETE') && !targetId.trim()) {
      setTargetId(songs[0]?.id || '1');
    }
    if (nextMethod === 'POST') {
      setTargetId('');
    }
  };

  const applyPreset = (preset: 'get_all' | 'post' | 'put' | 'delete' | 'verify_404') => {
    if (preset === 'get_all') {
      setMethod('GET');
      setTargetId('');
    } else if (preset === 'post') {
      setMethod('POST');
      setTargetId('');
      setSongName('I Wonder');
      setSongRate('9');
    } else if (preset === 'put') {
      const first = songs[0];
      setMethod('PUT');
      setTargetId(first?.id || '1');
      setSongName(first ? `${first.name} (Remastered)` : 'Good Morning (Remastered)');
      setSongRate('10');
    } else if (preset === 'delete') {
      const last = songs[songs.length - 1];
      setMethod('DELETE');
      setTargetId(last?.id || '4');
    } else if (preset === 'verify_404') {
      setMethod('GET');
      setTargetId('999');
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecuteRequest({
      method,
      targetId: method === 'POST' ? '' : targetId,
      name: songName,
      rate: songRate,
    });
    setRightTab('response');
  };

  const handleRunFullSequence = async () => {
    await onRunSequence();
    setRightTab('response');
  };

  const pythonSnippet = buildSingleRequestSnippet(
    method,
    mode === 'live' ? apiEndpoint : effectiveBaseUrl,
    targetId,
    songName,
    songRate
  );

  const handleCopySnippet = () => {
    navigator.clipboard.writeText(pythonSnippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 1800);
  };

  return (
    <section id="workbench" className="scroll-mt-20">
      {/* Workspace Toolbar: Mode Switch + API_ENDPOINT Input */}
      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Execution mode"
              className="inline-flex items-center rounded-lg bg-slate-100 p-1"
            >
              <button
                type="button"
                onClick={() => onModeChange('simulator')}
                className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'simulator'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Built-in Simulator
              </button>
              <button
                type="button"
                onClick={() => onModeChange('live')}
                className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'live'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Live mockapi.io URL
              </button>
            </div>

            {mode === 'simulator' ? (
              <button
                type="button"
                onClick={onResetSimulator}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Seed Data</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onExecuteRequest({
                    method: 'GET',
                    targetId: '',
                    name: '',
                    rate: '',
                    note: 'Sync Data Tab',
                  })
                }
                disabled={isRunning || !apiEndpoint.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sync Data Tab</span>
              </button>
            )}
          </div>

          <div className="flex flex-1 flex-col gap-1.5 sm:flex-row sm:items-center lg:max-w-xl">
            <label
              htmlFor="api-endpoint-input"
              className="text-xs font-semibold text-slate-600 whitespace-nowrap shrink-0"
            >
              API_ENDPOINT
            </label>
            <input
              id="api-endpoint-input"
              type="url"
              value={apiEndpoint}
              onChange={(e) => onApiEndpointChange(e.target.value)}
              placeholder="https://your-project-id.mockapi.io/Album"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        </div>

        {mode === 'live' && liveError && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{liveError}</span>
          </div>
        )}
      </div>

      {/* Two-Zone Sandbox Split: 60% Left Request Builder / 40% Right Data & Response Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Zone (7 cols ~58%) */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                REST Request Builder
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Test individual operations or run the full 4-step assignment sequence.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRunFullSequence}
              disabled={isRunning || (mode === 'live' && !apiEndpoint.trim())}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Run 4-Step Sequence</span>
            </button>
          </div>

          {/* Quick Scenario Presets */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 mr-1">Presets:</span>
            <button
              type="button"
              onClick={() => applyPreset('get_all')}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              GET All Songs
            </button>
            <button
              type="button"
              onClick={() => applyPreset('post')}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              POST New Song
            </button>
            <button
              type="button"
              onClick={() => applyPreset('put')}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              PUT Replace Song
            </button>
            <button
              type="button"
              onClick={() => applyPreset('delete')}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              DELETE Song
            </button>
            <button
              type="button"
              onClick={() => applyPreset('verify_404')}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              GET Missing ID (404 Error)
            </button>
          </div>

          <form onSubmit={handleSend} className="mt-5 space-y-5">
            {/* HTTP Method Segmented Control */}
            <div>
              <span className="mb-2 block text-xs font-semibold text-slate-600">
                HTTP Method
              </span>
              <div className="grid grid-cols-4 gap-2 rounded-lg bg-slate-100 p-1">
                {(['GET', 'POST', 'PUT', 'DELETE'] as HttpMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleMethodSelect(m)}
                    className={`rounded-md py-2 font-mono text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      method === m
                        ? METHOD_STYLES[m].active
                        : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Target URL & Path Segment Builder */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-8">
                <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Resolved Request URL
                </span>
                <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-xs text-slate-800 overflow-x-auto">
                  <span className="font-semibold mr-2 shrink-0 text-slate-500">
                    {method}
                  </span>
                  <span className="truncate">{resolvedUrl}</span>
                </div>
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="target-id-input"
                  className="mb-1.5 block text-xs font-semibold text-slate-600"
                >
                  Path ID {requiresId ? '(required)' : '(optional for GET)'}
                </label>
                <input
                  id="target-id-input"
                  type="text"
                  value={method === 'POST' ? '' : targetId}
                  disabled={method === 'POST'}
                  onChange={(e) => setTargetId(e.target.value)}
                  placeholder={method === 'POST' ? 'Auto-assigned' : 'e.g. 1'}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 disabled:bg-slate-100 disabled:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            {/* JSON Payload Editor for POST / PUT */}
            {showsBody && (
              <div className="space-y-4 border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">
                    JSON Payload (json= parameter)
                  </span>
                  <span className="text-xs text-slate-500">
                    All fields sent as strings
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="song-name-input"
                      className="mb-1.5 block text-xs font-medium text-slate-600"
                    >
                      name (string)
                    </label>
                    <input
                      id="song-name-input"
                      type="text"
                      required
                      value={songName}
                      onChange={(e) => setSongName(e.target.value)}
                      placeholder="Good Morning"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="song-rate-input"
                      className="mb-1.5 block text-xs font-medium text-slate-600"
                    >
                      rate (string)
                    </label>
                    <input
                      id="song-rate-input"
                      type="text"
                      required
                      value={songRate}
                      onChange={(e) => setSongRate(e.target.value)}
                      placeholder="9"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-slate-500">
                {method === 'GET' && 'Reads all records, or a single record when Path ID is provided.'}
                {method === 'POST' && 'Creates a new song record and returns HTTP 201.'}
                {method === 'PUT' && 'Replaces the target song record at /{id} and returns HTTP 200.'}
                {method === 'DELETE' && 'Removes the target song at /{id} and returns HTTP 200.'}
              </p>

              <button
                type="submit"
                disabled={
                  isRunning ||
                  (requiresId && !targetId.trim()) ||
                  (mode === 'live' && !apiEndpoint.trim())
                }
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{isRunning ? 'Sending...' : `Send ${method} Request`}</span>
              </button>
            </div>
          </form>

          {/* Equivalent Python requests block */}
          <div className="mt-6 border-t border-slate-200 pt-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">
                Equivalent Python requests Code
              </span>
              <button
                type="button"
                onClick={handleCopySnippet}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                {copiedSnippet ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy snippet</span>
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
              <code>{pythonSnippet}</code>
            </pre>
          </div>
        </div>

        {/* Right Zone (5 cols ~42%): Album Data Tab + Response Inspector */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
          {/* Segmented View Toggle */}
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div
              role="tablist"
              aria-label="Inspector view"
              className="inline-flex items-center rounded-lg bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'data'}
                onClick={() => setRightTab('data')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  rightTab === 'data'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Album Data Tab ({songs.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'response'}
                onClick={() => setRightTab('response')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  rightTab === 'response'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Response &amp; Output ({logs.length})
              </button>
            </div>

            <span className="text-xs text-slate-500 whitespace-nowrap">
              Resource: Album
            </span>
          </div>

          {rightTab === 'data' ? (
            <div className="p-5">
              <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                <span>Fields: id (string) · name (string) · rate (string)</span>
              </div>

              {songs.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-200 py-10 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    No songs in Album resource
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Send a POST request or reset seed data to populate songs.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="px-3.5 py-2.5">id</th>
                        <th className="px-3.5 py-2.5">name</th>
                        <th className="px-3.5 py-2.5 text-right">rate</th>
                        <th className="px-3.5 py-2.5 text-right">Target</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {songs.map((song) => (
                        <tr
                          key={song.id}
                          className="transition-colors hover:bg-slate-50"
                        >
                          <td className="px-3.5 py-2.5 font-mono text-xs text-slate-600 tabular-nums">
                            &quot;{song.id}&quot;
                          </td>
                          <td className="px-3.5 py-2.5 font-medium text-slate-900">
                            {song.name}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono text-xs text-slate-700 tabular-nums">
                            &quot;{song.rate}&quot;
                          </td>
                          <td className="px-3.5 py-2.5 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                title={`Edit song ${song.id} with PUT`}
                                aria-label={`Select song ${song.name} for PUT`}
                                onClick={() => {
                                  setMethod('PUT');
                                  setTargetId(song.id);
                                  setSongName(song.name);
                                  setSongRate(song.rate);
                                }}
                                className="rounded p-1.5 text-slate-500 hover:bg-amber-50 hover:text-amber-700 cursor-pointer"
                              >
                                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                title={`Delete song ${song.id} with DELETE`}
                                aria-label={`Select song ${song.name} for DELETE`}
                                onClick={() => {
                                  setMethod('DELETE');
                                  setTargetId(song.id);
                                }}
                                className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Raw JSON preview mirroring mockapi.io Data tab */}
              <div className="mt-4">
                <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                  JSON Representation
                </span>
                <pre className="max-h-56 overflow-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs leading-relaxed text-slate-100">
                  <code>{JSON.stringify(songs, null, 2)}</code>
                </pre>
              </div>
            </div>
          ) : (
            <div className="p-5 space-y-4">
              {!latestLog ? (
                <div className="rounded-lg border border-dashed border-slate-200 py-10 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    No requests sent yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Send a GET, POST, PUT, or DELETE request to inspect the response.
                  </p>
                </div>
              ) : (
                <>
                  {/* Status Summary */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      {latestLog.ok ? (
                        <CheckCircle2
                          className="h-4 w-4 text-emerald-600 shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <AlertTriangle
                          className="h-4 w-4 text-red-600 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span className="font-mono text-xs font-semibold text-slate-900">
                        {latestLog.method} ·{' '}
                        {latestLog.statusCode ?? 'ERR'} {latestLog.statusText}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {latestLog.durationMs} ms
                    </span>
                  </div>

                  {/* Python Terminal Print Output */}
                  <div>
                    <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                      Simulated Terminal Output (python mockapi.py)
                    </span>
                    <pre className="max-h-44 overflow-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs leading-relaxed text-slate-100">
                      <code>{latestLog.pythonOutput}</code>
                    </pre>
                  </div>

                  {/* .json() Response Body */}
                  <div>
                    <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                      response.json()
                    </span>
                    <pre className="max-h-48 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-800">
                      <code>
                        {typeof latestLog.responseBody === 'string'
                          ? latestLog.responseBody
                          : JSON.stringify(latestLog.responseBody, null, 2)}
                      </code>
                    </pre>
                  </div>

                  {/* Recent Request History */}
                  {logs.length > 1 && (
                    <div className="border-t border-slate-200 pt-3">
                      <span className="mb-2 block text-xs font-semibold text-slate-600">
                        Request History
                      </span>
                      <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200">
                        {logs.slice(0, 6).map((entry) => (
                          <li
                            key={entry.id}
                            className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`font-mono font-semibold shrink-0 ${
                                  METHOD_STYLES[entry.method].text
                                }`}
                              >
                                {entry.method}
                              </span>
                              <span className="truncate font-mono text-slate-600">
                                {entry.note || entry.url}
                              </span>
                            </div>
                            <span
                              className={`font-mono font-semibold shrink-0 tabular-nums ${
                                entry.ok ? 'text-emerald-700' : 'text-red-700'
                              }`}
                            >
                              {entry.statusCode ?? 'ERR'}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
