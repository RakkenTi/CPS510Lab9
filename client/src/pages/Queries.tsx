import { createSignal, For, Show } from 'solid-js';
import * as api from '../api';
import ResultsTable from '../components/ResultsTable';
import { btnSecondary, errorText } from '../ui';
import type { Meta, QueryDef, ResultSet } from '../types';

export default function Queries(props: { meta: Meta }) {
  const [results, setResults] = createSignal<Record<string, ResultSet | null>>({});
  const [errors, setErrors] = createSignal<Record<string, string>>({});
  const [busy, setBusy] = createSignal('');

  async function run(query: QueryDef): Promise<void> {
    setBusy(query.id);
    setErrors((previous) => ({ ...previous, [query.id]: '' }));
    try {
      const data = await api.runQuery(query.id);
      setResults((previous) => ({ ...previous, [query.id]: data }));
    } catch (caught) {
      setResults((previous) => ({ ...previous, [query.id]: null }));
      setErrors((previous) => ({
        ...previous,
        [query.id]: caught instanceof Error ? caught.message : String(caught),
      }));
    } finally {
      setBusy('');
    }
  }

  return (
    <div class="space-y-6">
      <h1 class="text-lg font-medium">Query tables</h1>

      <div class="divide-y divide-neutral-200 rounded border border-neutral-200 bg-white">
        <For each={props.meta.queries}>
          {(query) => (
            <section class="px-4 py-4">
              <div class="flex items-start justify-between gap-4">
                <div class="min-w-0">
                  <h2 class="text-sm font-medium">{query.title}</h2>
                  <p class="mt-1 max-w-3xl text-xs text-neutral-500">{query.description}</p>
                </div>
                <button class={btnSecondary} type="button" disabled={Boolean(busy())} onClick={() => void run(query)}>
                  {busy() === query.id ? 'Running…' : 'Run'}
                </button>
              </div>

              <details class="mt-3">
                <summary class="cursor-pointer text-xs text-neutral-500 hover:text-neutral-900">SQL</summary>
                <pre class="mt-2 overflow-x-auto rounded bg-neutral-50 p-3 font-mono text-xs leading-relaxed text-neutral-700">
                  {query.sql}
                </pre>
              </details>

              <Show when={errors()[query.id]}>
                <p class={`mt-3 ${errorText}`}>{errors()[query.id]}</p>
              </Show>

              <Show when={results()[query.id]}>
                {(data) => (
                  <div class="mt-3">
                    <ResultsTable columns={data().columns} rows={data().rows} />
                  </div>
                )}
              </Show>
            </section>
          )}
        </For>
      </div>
    </div>
  );
}
