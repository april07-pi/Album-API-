import React, { useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';
import { ScriptConfig } from '../types/album';
import { buildFullMockApiScript } from '../utils/pythonGenerator';

interface ScriptBuilderPanelProps {
  config: ScriptConfig;
  onConfigChange: (next: ScriptConfig) => void;
  onDownloadScript: () => void;
}

type SectionFilter = 'all' | 'get' | 'post' | 'put' | 'delete';

export const ScriptBuilderPanel: React.FC<ScriptBuilderPanelProps> = ({
  config,
  onConfigChange,
  onDownloadScript,
}) => {
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');
  const [copied, setCopied] = useState(false);

  const fullScript = buildFullMockApiScript(config);

  const getDisplayedCode = (): string => {
    if (sectionFilter === 'all') {
      return fullScript;
    }
    const markers: Record<Exclude<SectionFilter, 'all'>, [string, string | null]> = {
      get: ['# --- GET:', '# --- POST:'],
      post: ['# --- POST:', '# --- PUT:'],
      put: ['# --- PUT:', '# --- DELETE:'],
      delete: ['# --- DELETE:', null],
    };
    const [startMarker, endMarker] = markers[sectionFilter];
    const startIdx = fullScript.indexOf(startMarker);
    if (startIdx === -1) return fullScript;
    const endIdx = endMarker ? fullScript.indexOf(endMarker) : fullScript.length;
    return fullScript.slice(startIdx, endIdx).trimEnd();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getDisplayedCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const updateField = (field: keyof ScriptConfig, value: string) => {
    onConfigChange({ ...config, [field]: value });
  };

  return (
    <section id="python-script" className="scroll-mt-20">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Completed mockapi.py Script Builder
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Preserves each TODO comment directly above its implementation and uses{' '}
            <code className="font-mono text-xs text-slate-800">try/except</code> with{' '}
            <code className="font-mono text-xs text-slate-800">.raise_for_status()</code>.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy Code</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onDownloadScript}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Save mockapi.py</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Script Parameters Editor */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Script Parameters
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Customize test values written into the script below. Keep your starter file&apos;s exact variable names if your LMS template pre-defined them.
            </p>
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-4">
            <span className="block text-xs font-semibold text-emerald-700">
              POST · Create Song
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-2">
                <label
                  htmlFor="script-post-name"
                  className="mb-1 block text-xs text-slate-600"
                >
                  Song name
                </label>
                <input
                  id="script-post-name"
                  type="text"
                  value={config.postName}
                  onChange={(e) => updateField('postName', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="script-post-rate"
                  className="mb-1 block text-xs text-slate-600"
                >
                  rate
                </label>
                <input
                  id="script-post-rate"
                  type="text"
                  value={config.postRate}
                  onChange={(e) => updateField('postRate', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-4">
            <span className="block text-xs font-semibold text-amber-700">
              PUT · Replace Existing Song
            </span>
            <div className="grid grid-cols-4 gap-2.5">
              <div>
                <label
                  htmlFor="script-put-id"
                  className="mb-1 block text-xs text-slate-600"
                >
                  Target id
                </label>
                <input
                  id="script-put-id"
                  type="text"
                  value={config.putId}
                  onChange={(e) => updateField('putId', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="col-span-2">
                <label
                  htmlFor="script-put-name"
                  className="mb-1 block text-xs text-slate-600"
                >
                  New name
                </label>
                <input
                  id="script-put-name"
                  type="text"
                  value={config.putName}
                  onChange={(e) => updateField('putName', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="script-put-rate"
                  className="mb-1 block text-xs text-slate-600"
                >
                  rate
                </label>
                <input
                  id="script-put-rate"
                  type="text"
                  value={config.putRate}
                  onChange={(e) => updateField('putRate', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-4">
            <span className="block text-xs font-semibold text-red-700">
              DELETE · Remove &amp; Verify Error
            </span>
            <div>
              <label
                htmlFor="script-delete-id"
                className="mb-1 block text-xs text-slate-600"
              >
                Target id to delete
              </label>
              <input
                id="script-delete-id"
                type="text"
                value={config.deleteId}
                onChange={(e) => updateField('deleteId', e.target.value)}
                className="w-32 rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Code Viewer */}
        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-slate-900 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-950 px-4 py-2.5">
            <span className="font-mono text-xs font-medium text-slate-300">
              mockapi.py
            </span>

            <div
              role="group"
              aria-label="Filter script sections"
              className="flex items-center gap-1 rounded-lg bg-slate-900 p-1"
            >
              {(
                [
                  { id: 'all', label: 'All Sections' },
                  { id: 'get', label: 'GET' },
                  { id: 'post', label: 'POST' },
                  { id: 'put', label: 'PUT' },
                  { id: 'delete', label: 'DELETE' },
                ] as { id: SectionFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSectionFilter(tab.id)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    sectionFilter === tab.id
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <pre className="max-h-[540px] overflow-auto p-5 font-mono text-xs leading-relaxed text-slate-100">
            <code>{getDisplayedCode()}</code>
          </pre>
        </div>
      </div>
    </section>
  );
};
