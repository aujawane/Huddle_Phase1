import { readdir, readFile } from "node:fs/promises";
import { cleanupTestLocations } from "./management";
async function main() {
  let count = 0;
  for (const file of await readdir(".huddle-tests")) {
    if (!/^[a-f0-9-]{36}\.json$/.test(file)) continue;
    const manifest = JSON.parse(await readFile(`.huddle-tests/${file}`, "utf8"));
    if (file !== `${manifest.run}.json` || !/^[a-f0-9-]{36}$/.test(manifest.run)) throw new Error("Invalid test manifest.");
    if (!manifest.users.every((u: { email: string }) => u.email.startsWith(`huddle-test-${manifest.run}-`) && u.email.endsWith("@example.com"))) throw new Error("Unmarked account in manifest.");
    const deleted = await cleanupTestLocations(`HUDDLE TEST ${manifest.run.slice(0, 8)}`);
    count += deleted.length;
  }
  console.log(`Removed ${count} unreferenced UUID-marked test locations. No ordinary or demonstration locations selected.`);
}
main().catch((error) => { console.error(error instanceof Error ? error.message : "Test-only cleanup failed."); process.exitCode = 1; });
