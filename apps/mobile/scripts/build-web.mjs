# Ambil build standalone web lalu taruh ke www/ untuk Capacitor.
# Catatan: build memerlukan seluruh monorepo; skrip ini dijalankan dari root.
// @ts-check
import { cpSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../../");
const webDist = resolve(root, "apps/web/.next/standalone/apps/web");
const staticDist = resolve(root, "apps/web/.next/static");
const publicDist = resolve(root, "apps/web/public");
const target = resolve(import.meta.dirname, "../www");

if (!existsSync(webDist)) {
  console.info("Belum ada build web — menjalankan next build…");
  execSync("npm run build -w apps/web", { stdio: "inherit", cwd: root });
}

rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
cpSync(webDist, target, { recursive: true });
cpSync(staticDist, resolve(target, ".next/static"), { recursive: true });
cpSync(publicDist, target, { recursive: true });
console.info("www/ siap untuk `npx cap sync`");
