import { createSignal, onMount, Show, Switch, Match } from 'solid-js';
import { getMeta } from './api';
import Menu from './pages/Menu';
import Tables from './pages/Tables';
import Queries from './pages/Queries';
import TablePage from './pages/TablePage';
import type { Meta, Relation } from './types';

type View =
  | { type: 'menu' }
  | { type: 'tables' }
  | { type: 'queries' }
  | { type: 'table'; name: string };

const emptyMeta = (): Meta => ({ tables: [], views: [], queries: [] });

const navItem = (active: boolean) =>
  `block w-full rounded px-2 py-1.5 text-left text-sm ${
    active ? 'bg-neutral-900 text-white' : 'text-neutral-700 hover:bg-neutral-100'
  }`;

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

export default function App() {
  const parseHash = (): View => {
    const raw = window.location.hash.replace(/^#\/?/, '');
    const [type, name] = raw.split('/');
    if (type === 'table' && name) return { type: 'table', name: decodeURIComponent(name) };
    if (type === 'tables' || type === 'queries') return { type };
    return { type: 'menu' };
  };

  const hashFor = (next: View) => {
    if (next.type === 'table') return `#/table/${encodeURIComponent(next.name)}`;
    if (next.type === 'tables' || next.type === 'queries') return `#/${next.type}`;
    return '#/';
  };

  const [view, setViewSignal] = createSignal<View>(parseHash());
  const setView = (next: View) => {
    setViewSignal(next);
    const hash = hashFor(next);
    if (window.location.hash !== hash) window.location.hash = hash;
  };

  const [meta, setMeta] = createSignal<Meta>(emptyMeta());
  const [unlocked, setUnlocked] = createSignal(false);
  const [password, setPassword] = createSignal('');
  const [gateError, setGateError] = createSignal('');
  const [gateBusy, setGateBusy] = createSignal(false);

  async function load(): Promise<void> {
    setGateBusy(true);
    setGateError('');
    try {
      setMeta(await getMeta());
      setUnlocked(true);
    } catch (caught) {
      sessionStorage.removeItem('appPassword');
      setGateError(messageOf(caught));
    } finally {
      setGateBusy(false);
    }
  }

  onMount(() => {
    window.addEventListener('hashchange', () => setViewSignal(parseHash()));
    if (sessionStorage.getItem('appPassword')) void load();
  });

  function submitPassword(event: SubmitEvent): void {
    event.preventDefault();
    sessionStorage.setItem('appPassword', password());
    void load();
  }

  function exit(): void {
    sessionStorage.removeItem('appPassword');
    setPassword('');
    setUnlocked(false);
  }

  const allRelations = () => [...meta().tables, ...meta().views];
  const currentRelation = (): Relation | null => {
    const current = view();
    if (current.type !== 'table') return null;
    return allRelations().find((relation) => relation.name === current.name) ?? null;
  };

  const isActive = (type: View['type']) => view().type === type;
  const openRelation = (name: string) => setView({ type: 'table', name });

  return (
    <Show
      when={unlocked()}
      fallback={
        <div class="flex min-h-screen items-center justify-center bg-neutral-50 px-6">
          <form class="w-full max-w-xs" onSubmit={submitPassword}>
            <h1 class="text-base font-medium text-neutral-900">Car Rental Database</h1>
            <p class="mt-1 text-sm text-neutral-500">CPS510</p>

            <label class="mt-6 block text-sm text-neutral-700">
              Password
              <input
                class="mt-1 w-full rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-sm focus:border-neutral-900 focus:outline-none"
                type="password"
                autofocus
                value={password()}
                onInput={(event) => setPassword(event.currentTarget.value)}
              />
            </label>

            <Show when={gateError()}>
              <p class="mt-3 whitespace-pre-line text-sm text-red-700">{gateError()}</p>
            </Show>

            <button
              class="mt-4 w-full rounded bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-40"
              type="submit"
              disabled={gateBusy()}
            >
              {gateBusy() ? 'Checking…' : 'Open'}
            </button>
          </form>
        </div>
      }
    >
      <div class="flex min-h-screen bg-neutral-50 text-neutral-900">
        <aside class="sticky top-0 flex h-screen w-48 shrink-0 flex-col border-r border-neutral-200 bg-white px-3 py-4">
          <div class="px-2 pb-4">
            <p class="text-sm font-medium">Car Rental</p>
            <p class="text-xs text-neutral-500">CPS510</p>
          </div>

          <nav class="space-y-0.5">
            <button class={navItem(isActive('menu'))} type="button" onClick={() => setView({ type: 'menu' })}>
              Menu
            </button>
            <button
              class={navItem(isActive('tables') || isActive('table'))}
              type="button"
              onClick={() => setView({ type: 'tables' })}
            >
              Tables
            </button>
            <button class={navItem(isActive('queries'))} type="button" onClick={() => setView({ type: 'queries' })}>
              Query tables
            </button>
          </nav>

          <div class="mt-auto pt-6">
            <button
              class="w-full rounded border border-neutral-300 px-2 py-1.5 text-xs text-neutral-700 hover:bg-neutral-100"
              type="button"
              onClick={exit}
            >
              Exit
            </button>
          </div>
        </aside>

        <main class="min-w-0 flex-1">
          <div class="mx-auto max-w-6xl px-8 py-8">
            <Switch>
              <Match when={view().type === 'menu'}>
                <Menu onOpenQueries={() => setView({ type: 'queries' })} onExit={exit} />
              </Match>

              <Match when={view().type === 'tables'}>
                <Tables meta={meta()} onOpen={openRelation} />
              </Match>

              <Match when={view().type === 'queries'}>
                <Queries meta={meta()} />
              </Match>

              <Match when={view().type === 'table'}>
                <Show when={currentRelation()} fallback={<p class="text-sm text-neutral-400">Relation not found.</p>}>
                  {(relation) => <TablePage relation={relation()} />}
                </Show>
              </Match>
            </Switch>
          </div>
        </main>
      </div>
    </Show>
  );
}
