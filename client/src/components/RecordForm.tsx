import { createEffect, For, on, Show } from 'solid-js';
import { createStore } from 'solid-js/store';
import { btnPrimary, btnSecondary, inputClass } from '../ui';
import type { Column, Relation, Row } from '../types';

interface RecordFormProps {
  relation: Relation;
  mode: 'new' | 'edit';
  initial: Row | null;
  resetKey: unknown;
  busy: boolean;
  onSubmit: (values: Record<string, string>) => void;
  onCancel: () => void;
}

export default function RecordForm(props: RecordFormProps) {
  const today = (): string => {
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  };

  const fill = (): Record<string, string> => {
    const values: Record<string, string> = {};
    for (const column of props.relation.columns) {
      let current = props.initial?.[column.name];
      if (
        (current === null || current === undefined) &&
        props.mode === 'new' &&
        column.type === 'date' &&
        column.required
      ) {
        current = today();
      }
      values[column.name] = current === null || current === undefined ? '' : String(current);
    }
    return values;
  };

  const [values, setValues] = createStore<Record<string, string>>(fill());

  createEffect(
    on(
      () => props.resetKey,
      () => setValues(fill()),
      { defer: true },
    ),
  );

  const isKey = (column: Column) => props.relation.pk.includes(column.name);
  const isLocked = (column: Column) => props.mode === 'edit' && isKey(column);

  const placeholderFor = (column: Column): string => {
    if (column.autoId && props.mode === 'new') return 'auto';
    if (column.type === 'date') return 'YYYY-MM-DD';
    return column.required ? 'required' : 'optional';
  };

  return (
    <form
      class="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        props.onSubmit({ ...values });
      }}
    >
      <div class="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        <For each={props.relation.columns}>
          {(column) => (
            <label class="block">
              <span class="mb-1 flex items-baseline gap-1.5 text-xs font-medium text-neutral-600">
                {column.name}
                <Show when={column.required && !column.autoId}>
                  <span class="text-red-600">*</span>
                </Show>
                <Show when={isKey(column)}>
                  <span class="text-[11px] text-neutral-400">key</span>
                </Show>
                <Show when={column.unique}>
                  <span class="text-[11px] text-neutral-400">unique</span>
                </Show>
              </span>

              <Show
                when={column.options}
                fallback={
                  <input
                    class={inputClass}
                    type={column.type === 'date' ? 'date' : column.type === 'number' ? 'number' : 'text'}
                    step={column.type === 'number' ? (column.integer ? '1' : 'any') : undefined}
                    value={values[column.name]}
                    disabled={isLocked(column)}
                    placeholder={placeholderFor(column)}
                    onInput={(event) => setValues(column.name, event.currentTarget.value)}
                  />
                }
              >
                <select
                  class={inputClass}
                  value={values[column.name]}
                  disabled={isLocked(column)}
                  onChange={(event) => setValues(column.name, event.currentTarget.value)}
                >
                  <option value="">select…</option>
                  <For each={column.options}>
                    {(option) => (
                      <option value={option} selected={values[column.name] === option}>
                        {option}
                      </option>
                    )}
                  </For>
                </select>
              </Show>

              <Show when={column.hint}>
                <span class="mt-1 block text-[11px] text-neutral-400">{column.hint}</span>
              </Show>
            </label>
          )}
        </For>
      </div>

      <div class="flex items-center gap-2 border-t border-neutral-100 pt-4">
        <button class={btnPrimary} type="submit" disabled={props.busy}>
          {props.mode === 'edit' ? 'Save changes' : 'Insert record'}
        </button>
        <button class={btnSecondary} type="button" onClick={() => props.onCancel()} disabled={props.busy}>
          Cancel
        </button>
      </div>
    </form>
  );
}
