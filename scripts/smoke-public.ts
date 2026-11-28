import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { universities, categories, searchClubs, clubById, publicClient } from "../lib/catalog";
import { isDemoMode } from "../lib/config";
async function main() {
assert.equal(isDemoMode(), false);
const campuses = await universities("sdsu");
assert.equal(campuses.length, 1);
assert.equal(campuses[0].domain, "sdsu.edu");
const interests = await categories();
assert.equal(interests.length, 70);
const result = await searchClubs({ universityId: campuses[0].university_id, query: "", categories: [], slots: [], page: 1 });
assert.ok(Array.isArray(result.clubs));
assert.ok(result.total >= 0);
assert.equal(result.demo, false);
assert.equal(await clubById(999999), null);
const { error } = await publicClient().from("manager").select("manager_id").limit(1);
assert.ok(error, "Anonymous manager reads must be denied");
const evidence = { project: "yftlnxqiqthfzeawxvzb", universityMatches: campuses.length, categories: interests.length, clubs: result.total, anonymousManagerReadDenied: true, hostedWritesEnabled: process.env.HUDDLE_ENABLE_REMOTE_WRITES === "true", demoMode: false };
await writeFile("docs/public-read-verification.json", JSON.stringify(evidence, null, 2) + "\n");
console.log("Real Supabase anonymous read checks passed:", evidence);

}
main().catch(() => { console.error("Public read verification failed; credential values suppressed."); process.exitCode = 1; });
