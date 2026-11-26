export type ColumnType = 'string' | 'number' | 'date';

export interface Column {
  name: string;
  type: ColumnType;
  required?: boolean;
  autoId?: boolean;
  maxLength?: number;
  integer?: boolean;
  unique?: boolean;
  options?: string[];
  hint?: string;
}

export interface Relation {
  name: string;
  label: string;
  description: string;
  readOnly?: boolean;
  pk: string[];
  columns: Column[];
}

export interface QueryDef {
  id: string;
  title: string;
  description: string;
  sql: string;
}

export interface Meta {
  tables: Relation[];
  views: Relation[];
  queries: QueryDef[];
}

export interface StatusEntry {
  name: string;
  label: string;
  kind: 'table' | 'view';
  exists: boolean;
  count: number | null;
}

export interface LogEntry {
  statement: string;
  status: 'ok' | 'skipped' | 'error';
  message?: string;
}

export type Row = Record<string, unknown>;

export interface ResultSet {
  columns: string[];
  rows: Row[];
}
