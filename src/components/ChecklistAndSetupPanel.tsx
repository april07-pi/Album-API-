import React, { useState } from 'react';
import { CheckSquare, Square, Copy, Check, RotateCcw } from 'lucide-react';
import { ChecklistItem } from '../types/album';
import { MOCKAPI_SEED_SNIPPETS } from '../data/seedAlbum';

interface ChecklistAndSetupPanelProps {
  checklist: ChecklistItem[];
  onToggleItem: (id: string) => void;
  onResetChecklist: () => void;
}

export const ChecklistAndSetupPanel: React.FC<ChecklistAndSetupPanelProps> = ({
  checklist,
  onToggleItem,
  onResetChecklist,
}) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const completedCount = checklist.filter((item) => item.completed).length;
  const phases: ChecklistItem['phase'][] = [
    'Setup',
    'Script & Verification',
    'Submission',
  ];

  const handleCopyJson = (idx: number, payload: unknown) => {
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 1600);
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
      {/* Setup Guide (5 cols) */}
      <section
        id="setup-guide"
        className="lg:col-span-5 scroll-mt-20 rounded-xl border border-slate-200 bg-white p-6 space-y-5"
      >
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            mockapi.io Setup Guide
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Configure your <code className="font-mono text-xs">Album</code> resource and seed at least 3 JSON song records before running <code className="font-mono text-xs">python mockapi.py</code>.
          </p>
        </div>

        {/* Resource Schema Specification */}
        <div className="border-t border-slate-200 pt-4">
          <h3 className="text-xs font-semibold text-slate-700 mb-2.5">
            Required Resource Schema (Name: Album)
          </h3>
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 font-semibold">Field Name</th>
                  <th className="px-3 py-2 font-semibold">mockapi.io Type</th>
                  <th className="px-3 py-2 font-semibold">Example</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono">
                <tr>
                  <td className="px-3 py-2 text-slate-900 font-medium">id</td>
                  <td className="px-3 py-2 text-slate-600">string</td>
                  <td className="px-3 py-2 text-slate-500">&quot;1&quot;</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-900 font-medium">name</td>
                  <td className="px-3 py-2 text-slate-600">string</td>
                  <td className="px-3 py-2 text-slate-500">&quot;Good Morning&quot;</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-900 font-medium">rate</td>
                  <td className="px-3 py-2 text-slate-600">string</td>
                  <td className="px-3 py-2 text-slate-500">&quot;9&quot;</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Starter JSON Objects for Data Tab */}
        <div className="border-t border-slate-200 pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-700">
              Sample JSON Objects for Data Tab (3 Songs)
            </h3>
          </div>

          <div className="space-y-2.5">
            {MOCKAPI_SEED_SNIPPETS.map((song, idx) => (
              <div
                key={song.id}
                className="relative rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                <button
                  type="button"
                  onClick={() => handleCopyJson(idx, song)}
                  aria-label={`Copy JSON for ${song.name}`}
                  className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  {copiedIndex === idx ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <pre className="font-mono text-xs text-slate-800 pr-16">
                  <code>{JSON.stringify(song, null, 2)}</code>
                </pre>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Submission & Verification Checklist (7 cols) */}
      <section
        id="checklist"
        className="lg:col-span-7 scroll-mt-20 rounded-xl border border-slate-200 bg-white p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Practical Activity Checklist
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Track every requirement before submitting your script and Data tab screenshot.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {completedCount} / {checklist.length} done
            </span>
            <button
              type="button"
              onClick={onResetChecklist}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full bg-blue-600 transition-all duration-200"
            style={{
              width: `${Math.round((completedCount / checklist.length) * 100)}%`,
            }}
          />
        </div>

        <div className="mt-6 space-y-6">
          {phases.map((phase) => {
            const phaseItems = checklist.filter((i) => i.phase === phase);
            return (
              <div key={phase}>
                <h3 className="mb-2.5 text-xs font-semibold text-slate-500">
                  {phase}
                </h3>
                <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
                  {phaseItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleItem(item.id)}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 cursor-pointer"
                    >
                      {item.completed ? (
                        <CheckSquare
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                      )}
                      <div>
                        <p
                          className={`text-sm font-medium ${
                            item.completed
                              ? 'text-slate-500 line-through'
                              : 'text-slate-900'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.detail}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
