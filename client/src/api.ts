import type { LogEntry, Meta, ResultSet, StatusEntry } from './types';

export class ApiError extends Error {
  readonly log?: LogEntry[];

  constructor(message: string, log?: LogEntry[]) {
    super(message);
    this.log = log;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-app-password': sessionStorage.getItem('appPassword') || '',
    },
  });

  const text = await response.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  if (!response.ok) {
    const error = body as { error?: string; log?: LogEntry[] } | null;
    throw new ApiError(error?.error || `Request failed (${response.status})`, error?.log);
  }

  return body as T;
}

export const getMeta = () => request<Meta>('/api/meta');

export const getStatus = () => request<{ relations: StatusEntry[] }>('/api/status');

export const dropTables = () => request<{ log: LogEntry[] }>('/api/schema/drop', { method: 'POST' });

export const createTables = () =>
  request<{ log: LogEntry[] }>('/api/schema/create', { method: 'POST' });

export const populateTables = () =>
  request<{ log: LogEntry[] }>('/api/schema/populate', { method: 'POST' });

export const runQuery = (id: string) =>
  request<ResultSet>(`/api/queries/${encodeURIComponent(id)}/run`, { method: 'POST' });

const relationUrl = (name: string) => `/api/relations/${encodeURIComponent(name)}/rows`;

export const listRows = (name: string, search = '') =>
  request<ResultSet>(`${relationUrl(name)}?search=${encodeURIComponent(search)}`);

export const createRow = (name: string, values: Record<string, unknown>) =>
  request<{ inserted: { column: string; value: unknown } | null }>(relationUrl(name), {
    method: 'POST',
    body: JSON.stringify(values),
  });

export const updateRow = (
  name: string,
  keys: Record<string, unknown>,
  values: Record<string, unknown>,
) =>
  request<{ rowsAffected?: number }>(relationUrl(name), {
    method: 'PATCH',
    body: JSON.stringify({ keys, values }),
  });

export const deleteRow = (name: string, keys: Record<string, unknown>) =>
  request<{ rowsAffected?: number }>(relationUrl(name), {
    method: 'DELETE',
    body: JSON.stringify({ keys }),
  });
