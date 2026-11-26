import oracledb from 'oracledb';
import { execute, formatDate, withConnection } from './db.js';
import type { Column, Relation } from './schema.js';

type Bind = string | number | null;
export type Values = Record<string, unknown>;

const DEFAULT_LIMIT = 200;
const MAX_LIMIT = 1000;

function labelOf(column: Column): string {
  return column.name.replace(/_/g, ' ');
}

export function coerceValue(column: Column, raw: unknown): Bind {
  const text = raw === undefined || raw === null ? '' : String(raw).trim();

  if (text === '') {
    if (column.required && !column.autoId) {
      throw new Error(`${labelOf(column)} is required.`);
    }
    return null;
  }

  if (column.type === 'number') {
    const value = Number(text);
    if (!Number.isFinite(value)) {
      throw new Error(`${labelOf(column)} must be a number.`);
    }
    if (column.integer && !Number.isInteger(value)) {
      throw new Error(`${labelOf(column)} must be a whole number.`);
    }
    return value;
  }

  if (column.type === 'date') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    if (!match) {
      throw new Error(`${labelOf(column)} must be a date in YYYY-MM-DD format.`);
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const probe = new Date(year, month - 1, day);
    if (probe.getFullYear() !== year || probe.getMonth() !== month - 1 || probe.getDate() !== day) {
      throw new Error(`${labelOf(column)} is not a valid calendar date.`);
    }
    return text;
  }

  if (column.maxLength && text.length > column.maxLength) {
    throw new Error(`${labelOf(column)} cannot be longer than ${column.maxLength} characters.`);
  }
  if (column.options && !column.options.includes(text)) {
    throw new Error(`${labelOf(column)} must be one of: ${column.options.join(', ')}.`);
  }
  return text;
}

function columnByName(relation: Relation, name: string): Column {
  const column = relation.columns.find((candidate) => candidate.name === name);
  if (!column) {
    throw new Error(`Unknown column: ${name}`);
  }
  return column;
}

function columnRef(relation: Relation, name: string): string {
  return relation.readOnly ? `"${name}"` : name;
}

// Dates are bound as text so TO_DATE decides the calendar day, not a JS time zone.
function bindPlaceholder(column: Column, position: number): string {
  return column.type === 'date' ? `TO_DATE(:${position}, 'YYYY-MM-DD')` : `:${position}`;
}

// Oracle returns unquoted names in upper case; map them back to the declared spelling.
function normalizeRow(relation: Relation, row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    const column = relation.columns.find(
      (candidate) => candidate.name.toUpperCase() === key.toUpperCase(),
    );
    out[column ? column.name : key] = value instanceof Date ? formatDate(value) : value;
  }
  return out;
}

export interface ListOptions {
  search?: string;
  limit?: number | string;
}

export interface ListResult {
  rows: Record<string, unknown>[];
  columns: string[];
  rowCount: number;
  limit: number;
}

export async function listRows(
  relation: Relation,
  { search = '', limit = DEFAULT_LIMIT }: ListOptions = {},
): Promise<ListResult> {
  const maxRows = Math.min(Math.max(Number(limit) || DEFAULT_LIMIT, 1), MAX_LIMIT);
  const conditions: string[] = [];
  const binds: Record<string, string> = {};

  const term = String(search ?? '').trim();
  if (term) {
    binds.searchTerm = `%${term.toUpperCase()}%`;
    const matches = relation.columns.map(
      (column) => `UPPER(TO_CHAR(${columnRef(relation, column.name)})) LIKE :searchTerm`,
    );
    conditions.push(`(${matches.join(' OR ')})`);
  }

  let inner = `SELECT * FROM ${relation.name}`;
  if (conditions.length) {
    inner += ` WHERE ${conditions.join(' AND ')}`;
  }
  if (relation.pk.length) {
    inner += ` ORDER BY ${relation.pk.join(', ')}`;
  }

  const result = await execute(`SELECT * FROM (${inner}) WHERE ROWNUM <= ${maxRows}`, binds);
  const rows = (result.rows ?? []).map((row) => normalizeRow(relation, row));

  return {
    rows,
    columns: (result.metaData ?? []).map((meta) => meta.name),
    rowCount: rows.length,
    limit: maxRows,
  };
}

// NVL(MAX(pk), 0) + 1 keeps the app free of sequences and triggers.
async function nextId(connection: oracledb.Connection, relation: Relation, columnName: string): Promise<number> {
  const result = await connection.execute<{ NEXT_ID: number }>(
    `SELECT NVL(MAX(${columnName}), 0) + 1 AS NEXT_ID FROM ${relation.name}`,
    [],
    { outFormat: oracledb.OUT_FORMAT_OBJECT },
  );
  return Number(result.rows?.[0]?.NEXT_ID ?? 1);
}

export interface InsertResult {
  rowsAffected?: number;
  inserted: { column: string; value: Bind } | null;
}

export async function insertRow(relation: Relation, values: Values = {}): Promise<InsertResult> {
  if (relation.readOnly) {
    throw new Error(`${relation.name} is a read-only view.`);
  }

  const columns: string[] = [];
  const placeholders: string[] = [];
  const binds: Bind[] = [];
  let autoColumn: Column | null = null;

  for (const column of relation.columns) {
    const raw = values[column.name];
    const blank = raw === undefined || raw === null || String(raw).trim() === '';
    if (column.autoId && blank) {
      autoColumn = column;
      continue;
    }
    binds.push(coerceValue(column, raw));
    columns.push(column.name);
    placeholders.push(bindPlaceholder(column, binds.length));
  }

  const auto = autoColumn;

  return withConnection(async (connection) => {
    let generated: number | null = null;

    if (auto) {
      generated = await nextId(connection, relation, auto.name);
      binds.push(generated);
      columns.unshift(auto.name);
      placeholders.unshift(`:${binds.length}`);
    }

    const result = await connection.execute(
      `INSERT INTO ${relation.name} (${columns.join(', ')})
       VALUES (${placeholders.join(', ')})`,
      binds,
      { autoCommit: true },
    );

    return {
      rowsAffected: result.rowsAffected,
      inserted: auto ? { column: auto.name, value: generated } : null,
    };
  });
}

export interface UpdatePayload {
  keys?: Values;
  values?: Values;
}

export async function updateRow(
  relation: Relation,
  { keys = {}, values = {} }: UpdatePayload = {},
): Promise<{ rowsAffected?: number }> {
  if (relation.readOnly) {
    throw new Error(`${relation.name} is a read-only view.`);
  }

  const assignments: string[] = [];
  const where: string[] = [];
  const binds: Bind[] = [];

  for (const column of relation.columns) {
    if (relation.pk.includes(column.name)) continue;
    if (!Object.prototype.hasOwnProperty.call(values, column.name)) continue;
    binds.push(coerceValue(column, values[column.name]));
    assignments.push(`${column.name} = ${bindPlaceholder(column, binds.length)}`);
  }

  if (assignments.length === 0) {
    throw new Error('No values to update.');
  }

  for (const keyName of relation.pk) {
    const column = columnByName(relation, keyName);
    binds.push(coerceValue(column, keys[keyName]));
    where.push(`${keyName} = :${binds.length}`);
  }

  const result = await execute(
    `UPDATE ${relation.name}
        SET ${assignments.join(', ')}
      WHERE ${where.join(' AND ')}`,
    binds,
    { autoCommit: true },
  );

  return { rowsAffected: result.rowsAffected };
}

export async function deleteRow(relation: Relation, keys: Values = {}): Promise<{ rowsAffected?: number }> {
  if (relation.readOnly) {
    throw new Error(`${relation.name} is a read-only view.`);
  }

  const where: string[] = [];
  const binds: Bind[] = [];

  for (const keyName of relation.pk) {
    const column = columnByName(relation, keyName);
    binds.push(coerceValue(column, keys[keyName]));
    where.push(`${keyName} = :${binds.length}`);
  }

  const result = await execute(
    `DELETE FROM ${relation.name} WHERE ${where.join(' AND ')}`,
    binds,
    { autoCommit: true },
  );

  return { rowsAffected: result.rowsAffected };
}
