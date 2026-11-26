import { createSignal, For, onMount, Show } from 'solid-js';
import * as api from '../api';
import { btnSecondary, errorText, sectionLabel, successText } from '../ui';
import type { LogEntry, StatusEntry } from '../types';

interface Item {
  key: string;
  label: string;
  description: string;
  run: () => Promise<{ log: LogEntry[] }>;
}

const ITEMS: Item[] = [
  {
    key: 'drop',
    label: 'Drop tables',
    description: 'Remove all tables and views.',
    run: api.dropTables,
  },
  {
    key: 'create',
    label: 'Create tables',
    description: 'Create the tables and views.',
    run: api.createTables,
  },
  {
    key: 'populate',
    label: 'Populate tables',
    description: 'Reload the sample data.',
    run: api.populateTables,
  },
];

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

const logTone = (status: LogEntry['status']) => {
  if (status === 'error') return 'text-red-700';
  if (status === 'skipped') return 'text-neutral-400';
  return 'text-neutral-500';
};

export default function Menu(props: { onOpenQueries: () => void; onExit: () => void }) {
  const [status, setStatus] = createSignal<StatusEntry[]>([]);
  const [statusError, setStatusError] = createSignal('');
  const [busy, setBusy] = createSignal('');
  const [log, setLog] = createSignal<LogEntry[]>([]);
  const [notice, setNotice] = createSignal('');
  const [error, setError] = createSignal('');

  async function refreshStatus(): Promise<void> {
    try {
      const data = await api.getStatus();
      setStatus(data.relations);
      setStatusError('');
    } catch (caught) {
      setStatusError(messageOf(caught));
    }
  }

  onMount(() => void refreshStatus());

  async function runAction(item: Item): Promise<void> {
    setBusy(item.key);
    setError('');
    setNotice('');
    setLog([]);
    try {
      const result = await item.run();
      const entries = result.log ?? [];
      setLog(entries);
      const failed = entries.filter((entry) => entry.status === 'error').length;
      setNotice(`${item.label} finished${failed ? ` with ${failed} error(s)` : ''}.`);
      await refreshStatus();
    } catch (caught) {
      setError(messageOf(caught));
      const failedLog = (caught as { log?: LogEntry[] }).log;
      if (Array.isArray(failedLog)) setLog(failedLog);
    } finally {
      setBusy('');
    }
  }

  const present = () => status().filter((entry) => entry.exists).length;

  return (
    <div class="space-y-8">
      <header>
        <h1 class="text-lg font-medium">Database</h1>
        <p class="mt-1 text-sm text-neutral-500">
          {present()} of {status().length} relations present
        </p>
      </header>

      <ul class="divide-y divide-neutral-200 border-y border-neutral-200">
        <For each={ITEMS}>
          {(item, index) => (
            <li class="flex items-center gap-4 py-3">
              <span class="w-4 text-xs tabular-nums text-neutral-400">{index() + 1}</span>
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium">{item.label}</p>
                <p class="text-xs text-neutral-500">{item.description}</p>
              </div>
              <button
                class={btnSecondary}
                type="button"
                disabled={Boolean(busy())}
                onClick={() => void runAction(item)}
              >
                {busy() === item.key ? 'Working…' : 'Run'}
              </button>
            </li>
          )}
        </For>

        <li class="flex items-center gap-4 py-3">
          <span class="w-4 text-xs tabular-nums text-neutral-400">{ITEMS.length + 1}</span>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-medium">Query tables</p>
            <p class="text-xs text-neutral-500">Run the reports and open the views.</p>
          </div>
          <button class={btnSecondary} type="button" onClick={() => props.onOpenQueries()}>
            Open
          </button>
        </li>

        <li class="flex items-center gap-4 py-3">
          <span class="w-4 text-xs tabular-nums text-neutral-400">{ITEMS.length + 2}</span>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-medium">Exit</p>
            <p class="text-xs text-neutral-500">Close the application.</p>
          </div>
          <button class={btnSecondary} type="button" onClick={() => props.onExit()}>
            Exit
          </button>
        </li>
      </ul>

      <Show when={error()}>
        <p class={errorText}>{error()}</p>
      </Show>
      <Show when={notice()}>
        <p class={successText}>{notice()}</p>
      </Show>

      <Show when={log().length > 0}>
        <section>
          <h2 class={sectionLabel}>Execution log</h2>
          <ul class="mt-2 space-y-1">
            <For each={log()}>
              {(entry) => (
                <li class="text-xs">
                  <div class="flex gap-3">
                    <span class={`w-14 shrink-0 uppercase ${logTone(entry.status)}`}>{entry.status}</span>
                    <span class="min-w-0 flex-1 wrap-break-word text-neutral-600">{entry.statement}</span>
                  </div>
                  <Show when={entry.message}>
                    <p class="pl-17 text-red-700">{entry.message}</p>
                  </Show>
                </li>
              )}
            </For>
          </ul>
        </section>
      </Show>

      <section>
        <div class="flex items-baseline justify-between">
          <h2 class={sectionLabel}>Status</h2>
          <button class="text-xs text-neutral-500 hover:text-neutral-900" type="button" onClick={() => void refreshStatus()}>
            Refresh
          </button>
        </div>

        <Show when={statusError()}>
          <p class={`mt-2 ${errorText}`}>{statusError()}</p>
        </Show>

        <table class="mt-2 w-full max-w-3xl text-sm">
          <thead>
            <tr class="border-b border-neutral-200 text-left text-xs font-medium text-neutral-500">
              <th class="py-2 font-medium">Relation</th>
              <th class="py-2 text-right font-medium">Rows</th>
              <th class="py-2 text-right font-medium">State</th>
            </tr>
          </thead>
          <tbody>
            <For each={status()}>
              {(entry) => (
                <tr class="border-b border-neutral-100 last:border-0">
                  <td class="py-2">{entry.name}</td>
                  <td class="py-2 text-right tabular-nums text-neutral-600">
                    {entry.exists && entry.count !== null ? entry.count : '—'}
                  </td>
                  <td class="py-2 text-right">
                    <span class={entry.exists ? 'text-neutral-600' : 'text-red-700'}>
                      {entry.exists ? 'present' : 'missing'}
                    </span>
                  </td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </section>
    </div>
  );
}
