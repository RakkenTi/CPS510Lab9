import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export function splitSql(text: string): string[] {
  return String(text)
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .filter((line) => !/^\s*--/.test(line))
    .join('\n')
    .split(/;\s*(?:\n|$)/)
    .map((statement) => statement.trim())
    .filter(Boolean);
}

export async function loadScript(fileName: string): Promise<string[]> {
  const contents = await readFile(path.join(here, 'sql', fileName), 'utf8');
  return splitSql(contents);
}
