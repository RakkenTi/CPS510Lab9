import { createEffect, createSignal, For, on, Show } from 'solid-js';
import * as api from '../api';
import RecordForm from '../components/RecordForm';
import {
  btnPrimary,
  btnSecondary,
  dangerButton,
  errorText,
  inputClass,
  linkButton,
  successText,
} from '../ui';
import type { Relation, Row } from '../types';

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

export default function TablePage(props: { relation: Relation }) {
  const [rows, setRows] = createSignal<Row[]>([]);
  const [loading, setLoading] = createSignal(false);
  const [loadError, setLoadError] = createSignal('');
  const [actionError, setActionError] = createSignal('');
  const [notice, setNotice] = createSignal('');
  const [search, setSearch] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [formMode, setFormMode] = createSignal<'none' | 'new' | 'edit'>('none');
  const [formRow, setFormRow] = createSignal<Row | null>(null);

  const relation = () => props.relation;
  const columns = () => relation().columns.map((column) => column.name);
  const readOnly = () => Boolean(relation().readOnly);

  async function load(term = search()): Promise<void> {
    setLoading(true);
    setLoadError('');
    try {
      const data = await api.listRows(relation().name, term);
      setRows(data.rows);
    } catch (caught) {
      setRows([]);
      setLoadError(messageOf(caught));
    } finally {
      setLoading(false);
    }
  }

  createEffect(
    on(
      () => props.relation.name,
      () => {
        setSearch('');
        setFormMode('none');
        setFormRow(null);
        setActionError('');
        setNotice('');
        void load('');
      },
    ),
  );

  function openNew(): void {
    setFormRow(null);
    setFormMode('new');
    setActionError('');
    setNotice('');
  }

  function openEdit(row: Row): void {
    setFormRow(row);
    setFormMode('edit');
    setActionError('');
    setNotice('');
  }

  function closeForm(): void {
    setFormMode('none');
    setFormRow(null);
  }

  async function submit(values: Record<string, string>): Promise<void> {
    setBusy(true);
    setActionError('');
    setNotice('');
    try {
      const row = formRow();

      if (formMode() === 'edit' && row) {
        const keys: Record<string, unknown> = {};
        for (const pk of relation().pk) {
          keys[pk] = row[pk];
        }
        const result = await api.updateRow(relation().name, keys, values);
        setNotice(
          result.rowsAffected
            ? `${result.rowsAffected} record updated.`
            : 'Nothing was updated (the row no longer exists).',
        );
      } else {
        const result = await api.createRow(relation().name, values);
        setNotice(
          result.inserted
            ? `Record inserted (${result.inserted.column} = ${String(result.inserted.value)}).`
            : 'Record inserted.',
        );
      }

      closeForm();
      await load();
    } catch (caught) {
      setActionError(messageOf(caught));
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Row): Promise<void> {
    const label = relation()
      .pk.map((pk) => `${pk}=${String(row[pk])}`)
      .join(', ');
    if (!window.confirm(`Delete the row with ${label}?`)) return;

    setBusy(true);
    setActionError('');
    setNotice('');
    try {
      const keys: Record<string, unknown> = {};
      for (const pk of relation().pk) {
        keys[pk] = row[pk];
      }
      const result = await api.deleteRow(relation().name, keys);
      setNotice(result.rowsAffected ? 'Record deleted.' : 'Nothing was deleted.');
      await load();
    } catch (caught) {
      setActionError(messageOf(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div class="space-y-6">
      <header class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div class="flex items-baseline gap-2">
            <h1 class="text-lg font-medium">{relation().name}</h1>
            <span class="text-xs text-neutral-400">{readOnly() ? 'view' : 'table'}</span>
          </div>
          <p class="mt-1 max-w-2xl text-sm text-neutral-500">{relation().description}</p>
        </div>
        <Show when={!readOnly()}>
          <button class={btnPrimary} type="button" onClick={openNew} disabled={formMode() !== 'none'}>
            New record
          </button>
        </Show>
      </header>

      <form
        class="flex items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void load();
        }}
      >
        <input
          class={inputClass}
          type="search"
          placeholder={`Search ${relation().name} by any column`}
          value={search()}
          onInput={(event) => setSearch(event.currentTarget.value)}
        />
        <button class={btnSecondary} type="submit">
          Search
        </button>
        <button
          class="px-2 text-sm text-neutral-500 hover:text-neutral-900"
          type="button"
          onClick={() => {
            setSearch('');
            void load('');
          }}
        >
          Clear
        </button>
      </form>

      <Show when={loadError()}>
        <p class={errorText}>{loadError()}</p>
      </Show>
      <Show when={actionError()}>
        <p class={errorText}>{actionError()}</p>
      </Show>
      <Show when={notice()}>
        <p class={successText}>{notice()}</p>
      </Show>

      <Show when={formMode() !== 'none'}>
        <section class="rounded border border-neutral-200 bg-white p-4">
          <h2 class="mb-3 text-sm font-medium">
            {formMode() === 'edit' ? 'Edit record' : 'New record'}
          </h2>
          <RecordForm
            relation={relation()}
            mode={formMode() === 'edit' ? 'edit' : 'new'}
            initial={formRow()}
            resetKey={formMode() === 'edit' ? formRow() : 'new'}
            busy={busy()}
            onSubmit={(values) => void submit(values)}
            onCancel={closeForm}
          />
        </section>
      </Show>

      <section class="overflow-hidden rounded border border-neutral-200 bg-white">
        <Show when={loading()}>
          <p class="px-3 py-6 text-sm text-neutral-400">Loading…</p>
        </Show>

        <Show when={!loading()}>
          <Show
            when={rows().length > 0}
            fallback={
              <p class="px-3 py-6 text-sm text-neutral-400">
                No records {search() ? 'match that search' : 'in this relation'}.
              </p>
            }
          >
            <div class="max-h-[60vh] overflow-auto">
              <table class="w-full text-sm">
                <thead>
                  <tr class="text-left text-xs font-medium text-neutral-500">
                    <For each={columns()}>
                      {(column) => (
                        <th class="sticky top-0 border-b border-neutral-200 bg-neutral-50 px-3 py-2 font-medium whitespace-nowrap">
                          {column}
                        </th>
                      )}
                    </For>
                    <Show when={!readOnly()}>
                      <th class="sticky top-0 border-b border-neutral-200 bg-neutral-50 px-3 py-2 text-right font-medium">
                        Actions
                      </th>
                    </Show>
                  </tr>
                </thead>
                <tbody>
                  <For each={rows()}>
                    {(row) => (
                      <tr class="border-b border-neutral-100 last:border-0 hover:bg-neutral-50">
                        <For each={columns()}>
                          {(column) => (
                            <td
                              class={`whitespace-nowrap px-3 py-2 ${
                                typeof row[column] === 'number' ? 'text-right tabular-nums' : ''
                              } ${row[column] === null || row[column] === undefined ? 'text-neutral-300' : ''}`}
                            >
                              {row[column] === null || row[column] === undefined ? '—' : String(row[column])}
                            </td>
                          )}
                        </For>
                        <Show when={!readOnly()}>
                          <td class="whitespace-nowrap px-3 py-2 text-right">
                            <button class={linkButton} type="button" onClick={() => openEdit(row)} disabled={busy()}>
                              Edit
                            </button>
                            <span class="px-1 text-neutral-300">/</span>
                            <button class={dangerButton} type="button" onClick={() => void remove(row)} disabled={busy()}>
                              Delete
                            </button>
                          </td>
                        </Show>
                      </tr>
                    )}
                  </For>
                </tbody>
              </table>
            </div>
          </Show>
        </Show>

        <p class="border-t border-neutral-100 px-3 py-2 text-xs text-neutral-400">
          {rows().length} row(s)
        </p>
      </section>
    </div>
  );
}
