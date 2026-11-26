import process from 'node:process';
import readline from 'node:readline/promises';
import { closePool, execute, plainRow, type Row } from './db.js';
import { createTables, dropTables, populateTables, type LogEntry } from './maintenance.js';
import { QUERIES } from './queries.js';
import { VIEWS } from './schema.js';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const rule = '='.repeat(72);

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function printTable(columns: string[], rows: Row[]): void {
  if (!rows.length) {
    console.log('(no rows)');
    return;
  }

  const widths = columns.map((column) =>
    Math.max(String(column).length, ...rows.map((row) => String(row[column] ?? 'NULL').length)),
  );

  const render = (values: unknown[]) =>
    values.map((value, index) => String(value ?? 'NULL').padEnd(widths[index])).join(' | ');

  console.log(render(columns));
  console.log(widths.map((width) => '-'.repeat(width)).join('-+-'));
  for (const row of rows) {
    console.log(render(columns.map((column) => row[column])));
  }
  console.log(`\n${rows.length} row(s)`);
}

function printLog(log: LogEntry[]): void {
  for (const entry of log) {
    const tag = entry.status === 'ok' ? 'OK     ' : entry.status === 'skipped' ? 'SKIPPED' : 'ERROR  ';
    console.log(`  [${tag}] ${entry.statement}`);
    if (entry.message) console.log(`            ${entry.message}`);
  }
}

async function runSchemaTask(title: string, task: () => Promise<LogEntry[]>): Promise<void> {
  console.log(`\n${title}...\n`);
  try {
    const log = await task();
    printLog(log);
    const failed = log.filter((entry) => entry.status === 'error');
    console.log(
      failed.length
        ? `\nFinished with ${failed.length} error(s).`
        : `\nDone (${log.length} statement(s)).`,
    );
  } catch (error) {
    console.log(`ERROR: ${messageOf(error)}`);
    const log = (error as { log?: LogEntry[] }).log;
    if (Array.isArray(log)) printLog(log);
  }
}

async function runQuery(sql: string, label: string): Promise<void> {
  console.log(`\n${label}\n`);
  try {
    const result = await execute(sql);
    const columns = (result.metaData ?? []).map((meta) => meta.name);
    printTable(columns, (result.rows ?? []).map(plainRow));
  } catch (error) {
    console.log(`ERROR: ${messageOf(error)}`);
  }
}

async function queryMenu(): Promise<void> {
  for (;;) {
    console.log(`\n${rule}`);
    console.log(' Query Tables');
    console.log(rule);
    QUERIES.forEach((query, index) => {
      console.log(`  ${index + 1}) ${query.title}`);
    });
    VIEWS.forEach((view, index) => {
      console.log(`  ${QUERIES.length + index + 1}) View: ${view.name}`);
    });
    console.log('  B) Back to main menu');

    const choice = (await rl.question('\nChoose: ')).trim().toUpperCase();
    if (choice === 'B' || choice === '') return;

    const index = Number(choice) - 1;
    if (Number.isInteger(index) && index >= 0 && index < QUERIES.length) {
      const query = QUERIES[index];
      console.log(`\n${query.description}`);
      await runQuery(query.sql, query.title);
    } else if (Number.isInteger(index) && index < QUERIES.length + VIEWS.length) {
      const view = VIEWS[index - QUERIES.length];
      await runQuery(`SELECT * FROM ${view.name}`, view.label);
    } else {
      console.log('Invalid choice.');
    }

    await rl.question('\nPress [Enter] to continue...');
  }
}

async function main(): Promise<void> {
  console.log('\nCPS510 - Car Rental Management System (Node.js + Oracle)');

  for (;;) {
    console.log(`\n${rule}`);
    console.log(' Main Menu - select an operation');
    console.log(rule);
    console.log('  1) Drop Tables');
    console.log('  2) Create Tables');
    console.log('  3) Populate Tables');
    console.log('  4) Query Tables');
    console.log('  5) Exit');
    console.log('  M) Manual');

    const choice = (await rl.question('\nChoose: ')).trim().toUpperCase();

    if (choice === '1') await runSchemaTask('Dropping tables and views', dropTables);
    else if (choice === '2') await runSchemaTask('Creating tables and views', createTables);
    else if (choice === '3') await runSchemaTask('Populating tables', populateTables);
    else if (choice === '4') await queryMenu();
    else if (choice === '5' || choice === 'E') break;
    else if (choice === 'M') {
      console.log(
        '\nOptions 1-3 manage the schema, option 4 runs the reports and views.\n' +
          'The same actions are available as buttons in the web UI (npm start).',
      );
    } else {
      console.log('Invalid choice.');
    }
  }

  console.log('\nExiting...');
  rl.close();
  await closePool();
  process.exit(0);
}

main().catch(async (error: unknown) => {
  console.error(`\nFatal error: ${messageOf(error)}`);
  await closePool();
  process.exit(1);
});
