import { execute } from './db.js';
import { TABLES, VIEWS } from './schema.js';
import { loadScript } from './sql-scripts.js';

export interface LogEntry {
  statement: string;
  status: 'ok' | 'skipped' | 'error';
  message?: string;
}

export interface StatusEntry {
  name: string;
  label: string;
  kind: 'table' | 'view';
  exists: boolean;
  count: number | null;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function oracleCode(error: unknown): string | null {
  const match = /ORA-\d+/.exec(messageOf(error));
  return match ? match[0] : null;
}

function statementLabel(statement: string): string {
  const firstLine = statement.split('\n')[0].replace(/\s+/g, ' ').trim();
  return firstLine.length > 90 ? `${firstLine.slice(0, 87)}...` : firstLine;
}

async function runScript(fileName: string, options: { ignore?: string[] } = {}): Promise<LogEntry[]> {
  const statements = await loadScript(fileName);
  const ignore = options.ignore ?? [];
  const log: LogEntry[] = [];

  for (const statement of statements) {
    const label = statementLabel(statement);
    try {
      await execute(statement, {}, { autoCommit: true });
      log.push({ statement: label, status: 'ok' });
    } catch (error) {
      const code = oracleCode(error);
      if (code && ignore.includes(code)) {
        log.push({ statement: label, status: 'skipped', message: messageOf(error) });
        continue;
      }
      log.push({ statement: label, status: 'error', message: messageOf(error) });
      throw Object.assign(new Error(messageOf(error)), { log });
    }
  }

  return log;
}

export function dropTables(): Promise<LogEntry[]> {
  return runScript('drop.sql', { ignore: ['ORA-00942', 'ORA-01418'] });
}

export function createTables(): Promise<LogEntry[]> {
  return runScript('create.sql');
}

export function populateTables(): Promise<LogEntry[]> {
  return runScript('populate.sql');
}

export async function schemaStatus(): Promise<StatusEntry[]> {
  const [tableRows, viewRows] = await Promise.all([
    execute('SELECT table_name FROM user_tables'),
    execute('SELECT view_name FROM user_views'),
  ]);

  const existingTables = new Set((tableRows.rows ?? []).map((row) => String(row.TABLE_NAME)));
  const existingViews = new Set((viewRows.rows ?? []).map((row) => String(row.VIEW_NAME)));

  const status: StatusEntry[] = [];

  for (const table of TABLES) {
    const exists = existingTables.has(table.name.toUpperCase());
    let count: number | null = null;

    if (exists) {
      try {
        const result = await execute(`SELECT COUNT(*) AS TOTAL FROM ${table.name}`);
        count = Number(result.rows?.[0]?.TOTAL ?? 0);
      } catch {
        count = null;
      }
    }

    status.push({ name: table.name, label: table.label, kind: 'table', exists, count });
  }

  for (const view of VIEWS) {
    status.push({
      name: view.name,
      label: view.label,
      kind: 'view',
      exists: existingViews.has(view.name.toUpperCase()),
      count: null,
    });
  }

  return status;
}
