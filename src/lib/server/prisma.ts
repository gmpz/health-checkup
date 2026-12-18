import 'server-only';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../../../generated/prisma/client';

function createClient() {
  const connection = process.env.DATABASE_URL;
  if (!connection) throw new Error('DATABASE_URL is not configured');
  const url = new URL(connection);
  if (url.protocol !== 'mysql:') throw new Error('DATABASE_URL must use mysql://');

  return new PrismaClient({
    adapter: new PrismaMariaDb({
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: decodeURIComponent(url.pathname.slice(1)),
      connectionLimit: 5,
    }),
  });
}

const state = globalThis as typeof globalThis & { healthPrisma?: PrismaClient };
export const prisma = state.healthPrisma ??= createClient();
