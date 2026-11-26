import { createSignal, For, onMount, Show } from 'solid-js';
import { getStatus } from '../api';
import { errorText, sectionLabel } from '../ui';
import type { Meta, Relation, StatusEntry } from '../types';

export default function Tables(props: { meta: Meta; onOpen: (name: string) => void }) {
  const [counts, setCounts] = createSignal<Record<string, StatusEntry>>({});
  const [error, setError] = createSignal('');

  onMount(async () => {
    try {
      const data = await getStatus();
      const map: Record<string, StatusEntry> = {};
      for (const entry of data.relations) {
        map[entry.name] = entry;
      }
      setCounts(map);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
    }
  });

  const rowCount = (name: string): string => {
    const entry = counts()[name];
    if (!entry) return '—';
    if (!entry.exists) return 'missing';
    return entry.count === null ? '—' : String(entry.count);
  };

  const RelationList = (listProps: { items: Relation[] }) => (
    <table class="w-full text-sm">
      <thead>
        <tr class="border-b border-neutral-200 text-left text-xs font-medium text-neutral-500">
          <th class="py-2 font-medium">Relation</th>
          <th class="py-2 font-medium">Description</th>
          <th class="py-2 text-right font-medium">Rows</th>
        </tr>
      </thead>
      <tbody>
        <For each={listProps.items}>
          {(relation) => (
            <tr class="border-b border-neutral-100 last:border-0">
              <td class="py-2 pr-4 align-top">
                <button
                  class="text-sm text-neutral-900 underline-offset-2 hover:underline"
                  type="button"
                  onClick={() => props.onOpen(relation.name)}
                >
                  {relation.name}
                </button>
              </td>
              <td class="py-2 pr-4 align-top text-sm text-neutral-500">{relation.description}</td>
              <td class="py-2 text-right align-top tabular-nums text-neutral-600">
                {rowCount(relation.name)}
              </td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );

  return (
    <div class="space-y-8">
      <h1 class="text-lg font-medium">Tables</h1>

      <Show when={error()}>
        <p class={errorText}>{error()}</p>
      </Show>

      <RelationList items={props.meta.tables} />

      <section>
        <h2 class={sectionLabel}>Views</h2>
        <div class="mt-2">
          <RelationList items={props.meta.views} />
        </div>
      </section>
    </div>
  );
}
