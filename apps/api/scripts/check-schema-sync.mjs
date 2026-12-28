#!/usr/bin/env node
/**
 * Cek agar schema.prisma (SQLite, dev) dan schema.postgres.prisma (prod)
 * tidak melenceng. Satu-satunya perbedaan yang diizinkan adalah `provider`
 * pada blok datasource. Jalankan di CI: `npm run check:schema -w @skuy-cv/api`.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

function normalize(file) {
  return readFileSync(path.join(root, file), "utf8")
    .replace(/provider\s*=\s*"(sqlite|postgresql)"/g, 'provider = "<db>"')
    .replace(/\r\n/g, "\n")
    .trim();
}

const a = normalize("prisma/schema.prisma");
const b = normalize("prisma/schema.postgres.prisma");

if (a !== b) {
  console.error("✗ Skema Prisma tidak sinkron (selain provider datasource).");
  console.error("  Perbarui schema.prisma dan schema.postgres.prisma agar identik.");
  process.exit(1);
}

console.log("✓ Skema Prisma sinkron.");
