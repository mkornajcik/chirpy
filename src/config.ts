import type { MigrationConfig } from "drizzle-orm/migrator";

process.loadEnvFile();

function envOrThrow(key: string) {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Environment variable ${key} is not set`);
  }
  return value;
}

type Config = {
  db: DBConfig;
  api: APIConfig;
  jwt: JWTConfig;
};

type JWTConfig = {
  JWTSecret: string;
  defaultDuration: number;
};

type APIConfig = {
  fileServerHits: number;
  port: number;
  platform: string;
  polkaApiKey: string;
};

type DBConfig = {
  url: string;
  migrationConfig: MigrationConfig;
};

const migrationConfig: MigrationConfig = {
  migrationsFolder: "./src/db/out",
};

export const config: Config = {
  api: {
    fileServerHits: 0,
    port: Number(envOrThrow("PORT")),
    platform: envOrThrow("PLATFORM"),
    polkaApiKey: envOrThrow("POLKA_KEY"),
  },
  db: {
    url: envOrThrow("DB_URL"),
    migrationConfig: migrationConfig,
  },
  jwt: {
    JWTSecret: envOrThrow("JWT_SECRET"),
    defaultDuration: 3600,
  },
};
