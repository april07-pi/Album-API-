import { useEffect, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
import { WorkbenchPanel } from './components/WorkbenchPanel';
import { ScriptBuilderPanel } from './components/ScriptBuilderPanel';
import { ChecklistAndSetupPanel } from './components/ChecklistAndSetupPanel';
import {
  ChecklistItem,
  HttpMethod,
  LabMode,
  RequestLogEntry,
  ScriptConfig,
  SongRecord,
} from './types/album';
import {
  INITIAL_CHECKLIST,
  SEED_SONGS as DEFAULT_SONGS,
} from './data/seedAlbum';
import { buildFullMockApiScript } from './utils/pythonGenerator';

const STORAGE_KEYS = {
  songs: 'albumapi_sim_songs_v1',
  endpoint: 'albumapi_endpoint_v1',
  checklist: 'albumapi_checklist_v1',
  scriptConfig: 'albumapi_script_config_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [mode, setMode] = useState<LabMode>('simulator');
  const [apiEndpoint, setApiEndpoint] = useState<string>(() =>
    loadJson<string>(STORAGE_KEYS.endpoint, '')
  );
  const [simSongs, setSimSongs] = useState<SongRecord[]>(() =>
    loadJson<SongRecord[]>(STORAGE_KEYS.songs, DEFAULT_SONGS)
  );
  const [liveSongs, setLiveSongs] = useState<SongRecord[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(() =>
    loadJson<ChecklistItem[]>(STORAGE_KEYS.checklist, INITIAL_CHECKLIST)
  );
  const [scriptConfig, setScriptConfig] = useState<ScriptConfig>(() =>
    loadJson<ScriptConfig>(STORAGE_KEYS.scriptConfig, {
      apiEndpoint: '',
      postName: 'I Wonder',
      postRate: '9',
      putId: '1',
      putName: 'Good Morning (Remastered)',
      putRate: '10',
      deleteId: '2',
    })
  );
  const [logs, setLogs] = useState<RequestLogEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  const simSongsRef = useRef(simSongs);
  simSongsRef.current = simSongs;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.songs, JSON.stringify(simSongs));
  }, [simSongs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.endpoint, JSON.stringify(apiEndpoint));
    setScriptConfig((prev) => ({ ...prev, apiEndpoint }));
  }, [apiEndpoint]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.checklist, JSON.stringify(checklist));
  }, [checklist]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.scriptConfig, JSON.stringify(scriptConfig));
  }, [scriptConfig]);

  const activeSongs = mode === 'simulator' ? simSongs : liveSongs;

  const markVerificationStep = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: true } : item))
    );
  };

  const handleResetSimulator = () => {
    setSimSongs(DEFAULT_SONGS);
    simSongsRef.current = DEFAULT_SONGS;
    setLogs([]);
  };

  const executeSimulatorRequest = async (params: {
    method: HttpMethod;
    targetId: string;
    name: string;
    rate: string;
    note?: string;
  }): Promise<RequestLogEntry> => {
    const started = performance.now();
    const { method, targetId, name, rate, note } = params;
    const cleanId = targetId.trim();
    const base = 'https://simulator.local/api/v1/Album';
    const url = cleanId && method !== 'POST' ? `${base}/${cleanId}` : base;

    let current = [...simSongsRef.current];
    let statusCode = 200;
    let statusText = 'OK';
    let ok = true;
    let responseBody: unknown = null;
    let requestBody: Record<string, string> | null = null;
    let pythonOutput = '';

    if (method === 'GET') {
      if (!cleanId) {
        statusCode = 200;
        statusText = 'OK';
        responseBody = current;
        pythonOutput = `Status Code: 200\nSongs: ${JSON.stringify(current)}`;
        markVerificationStep('verify-get');
      } else {
        const found = current.find((s) => s.id === cleanId);
        if (found) {
          statusCode = 200;
          statusText = 'OK';
          responseBody = found;
          pythonOutput = `Status Code: 200\nSong: ${JSON.stringify(found)}`;
        } else {
          statusCode = 404;
          statusText = 'Not Found';
          ok = false;
          responseBody = 'Not found';
          pythonOutput = `HTTPError: 404 Client Error: Not Found for url: ${url}`;
        }
      }
    } else if (method === 'POST') {
      const maxId = current.reduce((max, s) => {
        const n = Number.parseInt(s.id, 10);
        return Number.isNaN(n) ? max : Math.max(max, n);
      }, 0);
      const created: SongRecord = {
        id: String(maxId + 1),
        name: name.trim() || 'Untitled Track',
        rate: rate.trim() || '8',
      };
      requestBody = { name: created.name, rate: created.rate };
      current = [...current, created];
      setSimSongs(current);
      simSongsRef.current = current;
      statusCode = 201;
      statusText = 'Created';
      responseBody = created;
      pythonOutput = `Status Code: 201\nCreated Song: ${JSON.stringify(created)}`;
      markVerificationStep('verify-post');
    } else if (method === 'PUT') {
      const idx = current.findIndex((s) => s.id === cleanId);
      requestBody = {
        name: name.trim() || 'Updated Track',
        rate: rate.trim() || '10',
      };
      if (idx === -1) {
        statusCode = 404;
        statusText = 'Not Found';
        ok = false;
        responseBody = 'Not found';
        pythonOutput = `HTTPError: 404 Client Error: Not Found for url: ${url}`;
      } else {
        const updated: SongRecord = {
          id: cleanId,
          name: requestBody.name,
          rate: requestBody.rate,
        };
        current[idx] = updated;
        setSimSongs(current);
        simSongsRef.current = current;
        statusCode = 200;
        statusText = 'OK';
        responseBody = updated;
        pythonOutput = `Status Code: 200\nUpdated Song: ${JSON.stringify(updated)}`;
        markVerificationStep('verify-put');
      }
    } else if (method === 'DELETE') {
      const idx = current.findIndex((s) => s.id === cleanId);
      if (idx === -1) {
        statusCode = 404;
        statusText = 'Not Found';
        ok = false;
        responseBody = 'Not found';
        pythonOutput = `HTTPError: 404 Client Error: Not Found for url: ${url}`;
      } else {
        const removed = current[idx];
        current = current.filter((s) => s.id !== cleanId);
        setSimSongs(current);
        simSongsRef.current = current;
        statusCode = 200;
        statusText = 'OK';
        responseBody = removed;
        pythonOutput = `Status Code: 200\nDeleted Song: ${JSON.stringify(removed)}`;
      }
    }

    const durationMs = Math.max(1, Math.round(performance.now() - started));
    const entry: RequestLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toLocaleTimeString(),
      method,
      url,
      requestBody,
      statusCode,
      statusText,
      ok,
      responseBody,
      pythonOutput,
      durationMs,
      note,
    };
    setLogs((prev) => [entry, ...prev].slice(0, 25));
    return entry;
  };

  const executeLiveRequest = async (params: {
    method: HttpMethod;
    targetId: string;
    name: string;
    rate: string;
    note?: string;
  }): Promise<RequestLogEntry> => {
    const started = performance.now();
    const { method, targetId, name, rate, note } = params;
    const base = apiEndpoint.trim().replace(/\/+$/, '');
    const cleanId = targetId.trim();
    const url = cleanId && method !== 'POST' ? `${base}/${cleanId}` : base;

    setLiveError(null);

    let requestBody: Record<string, string> | null = null;
    const fetchInit: RequestInit = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };

    if (method === 'POST' || method === 'PUT') {
      requestBody = {
        name: name.trim(),
        rate: rate.trim(),
      };
      fetchInit.body = JSON.stringify(requestBody);
    }

    try {
      const response = await fetch(url, fetchInit);
      const rawText = await response.text();
      let parsedBody: unknown = rawText;
      try {
        parsedBody = rawText ? JSON.parse(rawText) : null;
      } catch {
        parsedBody = rawText;
      }

      const ok = response.ok;
      let pythonOutput = '';
      if (ok) {
        pythonOutput = `Status Code: ${response.status}\nResponse: ${
          typeof parsedBody === 'string' ? parsedBody : JSON.stringify(parsedBody)
        }`;
        if (method === 'GET' && !cleanId && Array.isArray(parsedBody)) {
          setLiveSongs(parsedBody as SongRecord[]);
          markVerificationStep('verify-get');
        } else {
          if (method === 'POST') markVerificationStep('verify-post');
          if (method === 'PUT') markVerificationStep('verify-put');
          // Refresh Data Tab list after write operations
          if (method === 'POST' || method === 'PUT' || method === 'DELETE') {
            try {
              const refreshRes = await fetch(base);
              if (refreshRes.ok) {
                const refreshed = (await refreshRes.json()) as SongRecord[];
                if (Array.isArray(refreshed)) {
                  setLiveSongs(refreshed);
                }
              }
            } catch {
              // Ignore secondary refresh error
            }
          }
        }
      } else {
        pythonOutput = `HTTPError: ${response.status} Client Error: ${response.statusText} for url: ${url}`;
      }

      const durationMs = Math.max(1, Math.round(performance.now() - started));
      const entry: RequestLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toLocaleTimeString(),
        method,
        url,
        requestBody,
        statusCode: response.status,
        statusText: response.statusText || (ok ? 'OK' : 'Error'),
        ok,
        responseBody: parsedBody,
        pythonOutput,
        durationMs,
        note,
      };
      setLogs((prev) => [entry, ...prev].slice(0, 25));
      return entry;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Network error connecting to mockapi.io endpoint.';
      setLiveError(
        `Could not reach "${url}". Verify your mockapi.io Album URL includes https:// and the resource name.`
      );
      const durationMs = Math.max(1, Math.round(performance.now() - started));
      const entry: RequestLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toLocaleTimeString(),
        method,
        url,
        requestBody,
        statusCode: null,
        statusText: 'Network Error',
        ok: false,
        responseBody: message,
        pythonOutput: `RequestException: ${message}`,
        durationMs,
        note,
      };
      setLogs((prev) => [entry, ...prev].slice(0, 25));
      return entry;
    }
  };

  const handleExecuteRequest = async (params: {
    method: HttpMethod;
    targetId: string;
    name: string;
    rate: string;
    note?: string;
  }): Promise<RequestLogEntry> => {
    setIsRunning(true);
    try {
      if (mode === 'simulator') {
        return await executeSimulatorRequest(params);
      }
      return await executeLiveRequest(params);
    } finally {
      setIsRunning(false);
    }
  };

  const handleRunSequence = async () => {
    setIsRunning(true);
    try {
      const exec =
        mode === 'simulator' ? executeSimulatorRequest : executeLiveRequest;

      // 1. GET all songs
      await exec({
        method: 'GET',
        targetId: '',
        name: '',
        rate: '',
        note: 'Step 1 · GET all songs',
      });

      // 2. POST a new song
      const postEntry = await exec({
        method: 'POST',
        targetId: '',
        name: scriptConfig.postName || 'I Wonder',
        rate: scriptConfig.postRate || '9',
        note: 'Step 2 · POST create song',
      });

      const createdObj = postEntry.responseBody as Partial<SongRecord> | null;
      const sequenceTargetId =
        createdObj && typeof createdObj === 'object' && createdObj.id
          ? String(createdObj.id)
          : scriptConfig.putId || '1';

      // 3. PUT update that song
      await exec({
        method: 'PUT',
        targetId: sequenceTargetId,
        name: scriptConfig.putName || 'I Wonder (Album Version)',
        rate: scriptConfig.putRate || '10',
        note: `Step 3 · PUT update id ${sequenceTargetId}`,
      });

      // 4. DELETE that song
      const delEntry = await exec({
        method: 'DELETE',
        targetId: sequenceTargetId,
        name: '',
        rate: '',
        note: `Step 4 · DELETE id ${sequenceTargetId}`,
      });

      // 5. Follow-up GET on deleted ID to confirm HTTP error
      const verifyEntry = await exec({
        method: 'GET',
        targetId: sequenceTargetId,
        name: '',
        rate: '',
        note: `Step 5 · Follow-up GET id ${sequenceTargetId} (expects 404)`,
      });

      if (delEntry.ok && !verifyEntry.ok) {
        markVerificationStep('verify-delete');
      }
    } finally {
      setIsRunning(false);
    }
  };

  const handleDownloadScript = () => {
    const content = buildFullMockApiScript(scriptConfig);
    const blob = new Blob([content], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mockapi.py';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleToggleChecklist = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleResetChecklist = () => {
    setChecklist(INITIAL_CHECKLIST);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar onDownloadScript={handleDownloadScript} />

      <main className="mx-auto max-w-[1320px] px-6 py-10 space-y-12">
        {/* Clean Editorial Intro Header */}
        <section className="max-w-3xl">
          <p className="text-xs font-medium text-slate-500">
            Unit 5: Connecting Apps to Real-World Data via APIs · Python requests Practical
          </p>
          <h1
            className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Music Album REST API Workbench &amp; mockapi.py Studio
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Practice and verify <code className="font-mono text-sm text-slate-800">GET</code>,{' '}
            <code className="font-mono text-sm text-slate-800">POST</code>,{' '}
            <code className="font-mono text-sm text-slate-800">PUT</code>, and{' '}
            <code className="font-mono text-sm text-slate-800">DELETE</code> requests against
            the built-in simulator or your own{' '}
            <code className="font-mono text-sm text-slate-800">mockapi.io</code> Album
            resource, then export your completed <code className="font-mono text-sm text-slate-800">mockapi.py</code> script.
          </p>
        </section>

        {/* Interactive REST Workbench */}
        <WorkbenchPanel
          mode={mode}
          onModeChange={(nextMode) => {
            setMode(nextMode);
            setLiveError(null);
          }}
          apiEndpoint={apiEndpoint}
          onApiEndpointChange={setApiEndpoint}
          songs={activeSongs}
          onResetSimulator={handleResetSimulator}
          onExecuteRequest={handleExecuteRequest}
          onRunSequence={handleRunSequence}
          logs={logs}
          isRunning={isRunning}
          liveError={liveError}
        />

        {/* Complete mockapi.py Code Studio */}
        <ScriptBuilderPanel
          config={scriptConfig}
          onConfigChange={setScriptConfig}
          onDownloadScript={handleDownloadScript}
        />

        {/* Setup Guide & Assignment Checklist */}
        <ChecklistAndSetupPanel
          checklist={checklist}
          onToggleItem={handleToggleChecklist}
          onResetChecklist={handleResetChecklist}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-slate-500">
          <span>AlbumAPI Lab · Music Album REST Exercise</span>
          <span>GET (200) · POST (201) · PUT (200) · DELETE (200 + 404 verify)</span>
        </div>
      </footer>
    </div>
  );
}
