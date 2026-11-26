import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { NextFunction, Request, Response } from 'express';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env') });

export const APP_PASSWORD = process.env.APP_PASSWORD || '510g8a9';

const MAX_FAILURES = 5;
const LOCK_MS = 10 * 60 * 1000;

interface Attempt {
  failures: number;
  lockedUntil: number;
}

const attempts = new Map<string, Attempt>();

export function requirePassword(request: Request, response: Response, next: NextFunction): void {
  const key = request.ip ?? 'unknown';
  const now = Date.now();
  const record = attempts.get(key);

  if (request.get('x-app-password') === APP_PASSWORD) {
    attempts.delete(key);
    next();
    return;
  }

  if (record && record.lockedUntil > now) {
    response.status(429).json({ error: 'Too many attempts. Try again in a few minutes.' });
    return;
  }

  const failures = (record?.failures ?? 0) + 1;
  attempts.set(key, {
    failures,
    lockedUntil: failures >= MAX_FAILURES ? now + LOCK_MS : 0,
  });

  response.status(401).json({ error: 'Incorrect password.' });
}
