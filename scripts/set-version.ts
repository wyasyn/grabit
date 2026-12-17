// Sets the app version everywhere it lives: package.json (which tauri.conf.json reads)
// and the Rust crate (Cargo.toml and its Cargo.lock entry). Then commit and tag:
//
//   pnpm version:set 0.2.0
//   git commit -am "chore: release v0.2.0" && git tag v0.2.0 && git push --follow-tags

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const version = process.argv[2];
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  throw new Error("Usage: pnpm version:set <major.minor.patch>");
}

const file = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));

async function update(path: string, pattern: RegExp, replacement: string) {
  const text = await readFile(file(path), "utf8");
  if (!pattern.test(text)) throw new Error(`No version found in ${path}`);
  await writeFile(file(path), text.replace(pattern, replacement));
}

await update("package.json", /"version": "[^"]+"/, `"version": "${version}"`);
await update("src-tauri/Cargo.toml", /^version = "[^"]+"/m, `version = "${version}"`);
await update("src-tauri/Cargo.lock", /(name = "grabit"\nversion = )"[^"]+"/, `$1"${version}"`);
console.log(`Version set to ${version}`);
