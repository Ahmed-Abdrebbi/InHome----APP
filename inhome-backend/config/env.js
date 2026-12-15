const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

function buildDatabaseUrl() {
  const raw = process.env.DATABASE_URL;
  if (raw) {
    // Strip Prisma-specific ?schema=... query parameter if present so pg stays happy
    const parsed = new URL(raw);
    parsed.searchParams.delete('schema');
    return parsed.toString();
  }

  const user = encodeURIComponent(process.env.POSTGRES_USER || 'postgres');
  const pass = encodeURIComponent(process.env.POSTGRES_PASSWORD || 'postgres');
  const host = process.env.POSTGRES_HOST || '127.0.0.1';
  const port = process.env.POSTGRES_PORT || '5436';
  const db = process.env.POSTGRES_DB || 'inhome';
  return `postgresql://${user}:${pass}@${host}:${port}/${db}`;
}

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT) || 3000,
  DATABASE_URL: buildDatabaseUrl(),
  JWT_SECRET: process.env.JWT_SECRET || 'dev_inhome_secret_change_in_production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY || '',
  ADMIN_API_KEY: process.env.ADMIN_API_KEY || '',
  REQUIRE_VERIFIED_WORKERS: process.env.REQUIRE_VERIFIED_WORKERS === 'true',
  COMMISSION_RATE: Number(process.env.COMMISSION_RATE || 0),
};

if (env.NODE_ENV === 'production') {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('FATAL: JWT_SECRET must be set (>= 32 chars) in production.');
  }
  if (!process.env.CORS_ORIGIN || process.env.CORS_ORIGIN === '*') {
    throw new Error('FATAL: CORS_ORIGIN must be restricted in production.');
  }
}

module.exports = env;
