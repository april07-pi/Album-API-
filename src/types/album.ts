export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export type LabMode = 'simulator' | 'live';

export interface SongRecord {
  id: string;
  name: string;
  rate: string;
}

export interface RequestLogEntry {
  id: string;
  timestamp: string;
  method: HttpMethod;
  url: string;
  requestBody: Record<string, string> | null;
  statusCode: number | null;
  statusText: string;
  ok: boolean;
  responseBody: unknown;
  pythonOutput: string;
  durationMs: number;
  note?: string;
}

export interface ChecklistItem {
  id: string;
  phase: 'Setup' | 'Script & Verification' | 'Submission';
  title: string;
  detail: string;
  completed: boolean;
}

export interface ScriptConfig {
  apiEndpoint: string;
  postName: string;
  postRate: string;
  putId: string;
  putName: string;
  putRate: string;
  deleteId: string;
}
