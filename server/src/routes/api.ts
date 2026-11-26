import { Router } from 'express';
import type { Request, RequestHandler, Response } from 'express';
import { deleteRow, insertRow, listRows, updateRow } from '../crud.js';
import { execute, plainRow } from '../db.js';
import { createTables, dropTables, populateTables, schemaStatus } from '../maintenance.js';
import { findQuery, QUERIES } from '../queries.js';
import { findRelation, metaPayload } from '../schema.js';
import type { Relation } from '../schema.js';

const router = Router();

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function friendlyMessage(message: string): string {
  const unreachable = /ORA-12170|ORA-12541|ORA-12545|NJS-5\d\d|ECONNREFUSED|ETIMEDOUT|ENOTFOUND/i;
  if (unreachable.test(message)) {
    return `${message}\n\nCould not reach the Oracle server. Check your network or VPN and the ` +
      'DB_USER / DB_PASSWORD / DB_CONNECT_STRING values in server/.env.';
  }
  return message;
}

function handle(handler: (request: Request, response: Response) => Promise<void> | void): RequestHandler {
  return (request, response) => {
    Promise.resolve(handler(request, response)).catch((error: unknown) => {
      const message = friendlyMessage(messageOf(error));
      const status = /credentials are missing/i.test(message) ? 503 : 400;
      const log = (error as { log?: unknown } | null)?.log;
      response.status(status).json({ error: message, log });
    });
  };
}

function requireRelation(request: Request): Relation {
  const relation = findRelation(request.params.name);
  if (!relation) {
    throw new Error(`Unknown table or view: ${request.params.name}`);
  }
  return relation;
}

router.get(
  '/meta',
  handle((_request, response) => {
    response.json({
      ...metaPayload(),
      queries: QUERIES.map(({ id, title, description, sql }) => ({ id, title, description, sql })),
    });
  }),
);

router.get(
  '/status',
  handle(async (_request, response) => {
    response.json({ relations: await schemaStatus() });
  }),
);

router.post(
  '/schema/drop',
  handle(async (_request, response) => {
    response.json({ log: await dropTables() });
  }),
);

router.post(
  '/schema/create',
  handle(async (_request, response) => {
    response.json({ log: await createTables() });
  }),
);

router.post(
  '/schema/populate',
  handle(async (_request, response) => {
    response.json({ log: await populateTables() });
  }),
);

router.post(
  '/queries/:id/run',
  handle(async (request, response) => {
    const query = findQuery(request.params.id);
    if (!query) {
      throw new Error(`Unknown query: ${request.params.id}`);
    }

    const result = await execute(query.sql);

    response.json({
      rows: (result.rows ?? []).map(plainRow),
      columns: (result.metaData ?? []).map((meta) => meta.name),
    });
  }),
);

router.get(
  '/relations/:name/rows',
  handle(async (request, response) => {
    const relation = requireRelation(request);
    const search = typeof request.query.search === 'string' ? request.query.search : '';
    const limit = typeof request.query.limit === 'string' ? request.query.limit : undefined;
    response.json(await listRows(relation, { search, limit }));
  }),
);

router.post(
  '/relations/:name/rows',
  handle(async (request, response) => {
    const relation = requireRelation(request);
    response.json(await insertRow(relation, request.body ?? {}));
  }),
);

router.patch(
  '/relations/:name/rows',
  handle(async (request, response) => {
    const relation = requireRelation(request);
    response.json(await updateRow(relation, request.body ?? {}));
  }),
);

router.delete(
  '/relations/:name/rows',
  handle(async (request, response) => {
    const relation = requireRelation(request);
    response.json(await deleteRow(relation, request.body?.keys ?? {}));
  }),
);

export default router;
