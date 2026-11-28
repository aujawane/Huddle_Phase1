import { test } from "node:test";
import assert from "node:assert/strict";
import { getSupabaseConfig, HUDDLE_PROJECT_REF, assertWritesEnabled } from "../lib/config";
import { parseSearch, parseClubInput, safeUrl, positiveId } from "../lib/validation";
import { demoClubs, matchesClub } from "../lib/demo-data";
const search = (values: Record<string, string> = {}) => parseSearch(new URLSearchParams({ university: "1", ...values }));
test("configuration pins hosted clients to Huddle and rejects privileged keys", () => {
  const env = { NEXT_PUBLIC_SUPABASE_URL: `https://${HUDDLE_PROJECT_REF}.supabase.co`, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test" };
  assert.equal(getSupabaseConfig(env).local, false);
  assert.throws(() => getSupabaseConfig({ ...env, NEXT_PUBLIC_SUPABASE_URL: "https://parfait.supabase.co" }));
  assert.throws(() => getSupabaseConfig({ ...env, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_secret_no" }));
  assert.throws(() => getSupabaseConfig({}));
  const key = (role: string, ref: string) => `header.${Buffer.from(JSON.stringify({ role, ref })).toString("base64")}.signature`;
  assert.throws(() => getSupabaseConfig({ ...env, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key("service_role", HUDDLE_PROJECT_REF) }));
  assert.throws(() => getSupabaseConfig({ ...env, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key("anon", "other") }));
  assert.equal(getSupabaseConfig({ ...env, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key("anon", HUDDLE_PROJECT_REF) }).local, false);
});
test("remote writes fail closed", () => {
  const original = { ...process.env };
  try {
    process.env.NEXT_PUBLIC_SUPABASE_URL = `https://${HUDDLE_PROJECT_REF}.supabase.co`;
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    delete process.env.HUDDLE_ENABLE_REMOTE_WRITES;
    assert.throws(assertWritesEnabled);
    process.env.HUDDLE_ENABLE_REMOTE_WRITES = "false";
    assert.throws(assertWritesEnabled);
  } finally { process.env = original; }
});
test("search validates IDs, bounds, time pairs and weekdays", () => {
  assert.throws(() => positiveId("1e3")); assert.throws(() => positiveId("9007199254740993"));
  assert.throws(() => search({ categories: "1,-2" }));
  assert.throws(() => search({ slots: '{"days":[]}' }));
  assert.throws(() => search({ slots: '[{"days":[7],"start":"","end":""}]' }));
  assert.throws(() => search({ slots: '[{"days":[],"start":"18:00","end":"17:00"}]' }));
  assert.throws(() => search({ slots: '[{"days":[],"start":"25:00","end":"26:00"}]' }));
  assert.throws(() => search({ slots: '[{"days":[],"start":"18:00"}]' }));
  assert.throws(() => search({ page: "0" }));
  assert.throws(() => search({ q: "x".repeat(121) }));
  assert.deepEqual(search({ categories: "1,1,2" }).categories, [1, 2]);
});
test("demo filtering uses any interest and any slot, full containment, Sunday zero", () => {
  const club = demoClubs[0];
  assert.equal(matchesClub(club, search({ q: "LEARNING" })), true);
  assert.equal(matchesClub(club, search({ q: "%" })), false);
  assert.equal(matchesClub(club, search({ categories: "999,1" })), true);
  assert.equal(matchesClub(club, search({ categories: "2" })), false);
  assert.equal(matchesClub(club, search({ slots: '[{"days":[2],"start":"18:00","end":"19:30"}]' })), true);
  assert.equal(matchesClub(club, search({ slots: '[{"days":[2],"start":"18:30","end":"20:00"}]' })), false);
  assert.equal(matchesClub(club, search({ slots: '[{"days":[0],"start":"","end":""}]' })), false);
  assert.equal(matchesClub({ ...club, meetings: [{ ...club.meetings[0], day_of_week: 0 }] }, search({ slots: '[{"days":[0],"start":"","end":""}]' })), true);
  assert.equal(matchesClub({ ...club, meetings: [{ ...club.meetings[0], end_time: null }] }, search({ slots: '[{"days":[],"start":"17:00","end":"20:00"}]' })), false);
});
const validClub = { university_id: 1, name: " Coding ", description: "All majors welcome", status: "pending", categories: [1], meetings: [{ day_of_week: 0, start_time: "10:00", end_time: "11:00", building: "Hall", room: "" }], links: [{ link_type: "Website", url: "https://example.com" }] };
test("club payload validates limits and rejects scripts, invalid schedules and statuses", () => {
  assert.equal(parseClubInput(validClub).name, "Coding");
  assert.throws(() => parseClubInput({ ...validClub, name: " " }));
  assert.throws(() => parseClubInput({ ...validClub, status: "admin" }));
  assert.throws(() => parseClubInput({ ...validClub, meetings: [{ ...validClub.meetings[0], end_time: "09:00" }] }));
  assert.throws(() => parseClubInput({ ...validClub, links: [{ link_type: "Bad", url: "javascript:alert(1)" }] }));
  assert.throws(() => parseClubInput({ ...validClub, links: [{ link_type: "Bad", url: "https://user:password@example.com" }] }));
  assert.equal(safeUrl("data:text/html,test"), null);
  assert.equal(safeUrl("//example.com"), null);
  assert.equal(safeUrl("https://example.com"), "https://example.com/");
});
