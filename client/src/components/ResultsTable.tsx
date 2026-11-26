import { For, Show } from 'solid-js';
import type { Row } from '../types';

export default function ResultsTable(props: { columns: string[]; rows: Row[]; emptyText?: string }) {
  const rows = () => props.rows ?? [];
  const columns = () => props.columns ?? [];

  const cellClass = (row: Row, column: string) =>
    `whitespace-nowrap px-3 py-1.5 ${typeof row[column] === 'number' ? 'text-right tabular-nums' : ''} ${
      row[column] === null || row[column] === undefined ? 'text-neutral-300' : ''
    }`;

  return (
    <Show
      when={rows().length > 0}
      fallback={<p class="text-sm text-neutral-400">{props.emptyText ?? 'No rows returned.'}</p>}
    >
      <div class="overflow-x-auto rounded border border-neutral-200">
        <table class="w-full text-sm">
          <thead>
            <tr class="text-left text-xs text-neutral-500">
              <For each={columns()}>
                {(column) => (
                  <th class="whitespace-nowrap border-b border-neutral-200 bg-neutral-50 px-3 py-2 font-medium">
                    {column}
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={rows()}>
              {(row) => (
                <tr class="border-b border-neutral-100 last:border-0">
                  <For each={columns()}>
                    {(column) => (
                      <td class={cellClass(row, column)}>
                        {row[column] === null || row[column] === undefined ? '—' : String(row[column])}
                      </td>
                    )}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </Show>
  );
}
