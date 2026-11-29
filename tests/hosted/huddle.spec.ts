import type { Page } from "@playwright/test";
import { test, expect, newTestContext, authorizePreviewContext, previewRequestHeaders, testOrigin } from "./fixtures";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { testAdminClient, management, ref, cleanupTestLocations, cleanupTestTags } from "../../scripts/hosted/management";
import { getSupabaseConfig } from "../../lib/config";

type Account = { id: string; email: string; password: string; client: SupabaseClient };
const run = randomUUID();
const prefix = `HUDDLE TEST ${run.slice(0, 8)}`;
const users: Account[] = [];
const clubs: number[] = [];
const clubOwners = new Map<number, Account>();
const evidence: Record<string, unknown> = { project: ref, applicationOrigin:testOrigin, run, startedAt: new Date().toISOString(), checks: [] };
const checks = evidence.checks as string[];
let admin: SupabaseClient, owner: Account, outsider: Account;
let campus: number, category: number;
const config = getSupabaseConfig();
const anonymous = createClient(config.url, config.key, { auth: { persistSession: false, autoRefreshToken: false } });
async function remember() {
  await mkdir(".huddle-tests", { recursive: true });
  await writeFile(`.huddle-tests/${run}.json`, JSON.stringify({ run, users: users.map(({ id, email }) => ({ id, email })), clubs }, null, 2), { mode: 0o600 });
}
async function account(label: string): Promise<Account> {
  const email = `huddle-test-${run}-${label}@example.com`;
  const password = `Huddle!${randomUUID()}a9`;
  const created = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { huddle_test: true, huddle_run: run } });
  expect(created.error?.message, "Disposable account provisioning").toBeUndefined();
  const client = createClient(config.url, config.key, { auth: { persistSession: false, autoRefreshToken: false } });
  const result = { id: created.data.user!.id, email, password, client };
  users.push(result); await remember();
  expect((await client.auth.signInWithPassword({ email, password })).error).toBeNull();
  return result;
}
async function login(page: Page, user: Account) {
  await page.goto("/manager/login");
  await page.getByText("Use an existing password account", { exact: true }).click();
  await page.getByLabel("Email address", { exact: true }).fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill(user.password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/manager$/);
  await expect(page.getByRole("heading", { name: "Club workspace" })).toBeVisible();
}
async function chooseTag(page: Page, name: string) {
  await page.getByRole("combobox",{name:"Search or create tags",exact:true}).fill(name);
  await page.getByRole("option").filter({hasText:name}).first().getByRole("button").click();
}
async function createTag(page: Page, name: string) {
  await page.getByRole("combobox",{name:"Search or create tags",exact:true}).fill(name);
  await page.getByRole("option").filter({hasText:`Create “${name}”`}).getByRole("button").click();
}
async function save(page: Page) {
  await page.getByRole("button", { name: "Save club", exact: true }).click();
  await expect(page).toHaveURL(/\/manager\?saved=1$/);
}
test.beforeAll(async () => {
  if(process.env.HUDDLE_PRODUCTION_ORIGIN) await mkdir("docs/screenshots/production",{recursive:true});
  admin = await testAdminClient();
  const project = await management(`/projects/${ref}`);
  expect(project.id).toBe(ref);
  owner = await account("owner"); outsider = await account("outsider");
  const universities = await anonymous.from("university").select("university_id").eq("domain", "sdsu.edu").single();
  campus = universities.data!.university_id;
  const categories = await anonymous.from("category").select("category_id").eq("category_name", "Computer Science").single();
  category = categories.data!.category_id;
});
test.afterAll(async () => {
  const cleanup: string[] = [];
  if (admin) {
    for (const account of users) {
      const owned = await account.client.from("club_manager").select("club_id");
      const ids = (owned.data ?? []).map((a) => a.club_id);
      if (ids.length) {
        const remaining = await account.client.from("club").select("club_id,name").in("club_id",ids).like("name", `${prefix}%`);
        for (const record of remaining.data ?? []) if (record.name.startsWith(prefix)) { if (!clubs.includes(record.club_id)) clubs.push(record.club_id); clubOwners.set(record.club_id,account); }
      }
    }
    for (const id of clubs) {
      const manager = clubOwners.get(id) ?? owner;
      const record = await manager.client.from("club").select("name").eq("club_id", id).maybeSingle();
      if (record.data?.name.startsWith(prefix)) {
        const listed = await manager.client.storage.from("huddle-club-logos").list(String(id));
        if (listed.data?.length) await manager.client.storage.from("huddle-club-logos").remove(listed.data.map((o) => `${id}/${o.name}`));
        const deleted = await manager.client.rpc("delete_club", { p_club_id: id });
        if (deleted.error) cleanup.push(`Club ${id} cleanup failed`);
      }
    }
    try { await cleanupTestTags(clubs,run); }
    catch { cleanup.push("Run-specific unused custom tag cleanup failed"); }
    try { await cleanupTestLocations(prefix); }
    catch { cleanup.push("Run-specific unused location cleanup failed"); }
    for (const user of users) {
      const verified = await admin.auth.admin.getUserById(user.id);
      if (verified.data.user?.user_metadata.huddle_run === run && verified.data.user?.user_metadata.huddle_test === true) {
        const deleted = await admin.auth.admin.deleteUser(user.id);
        if (deleted.error) cleanup.push(`Disposable account ${user.id} cleanup failed`);
      }
    }
  }
  evidence.completedAt = new Date().toISOString(); evidence.cleanupErrors = cleanup;
  await writeFile(process.env.HUDDLE_PRODUCTION_ORIGIN?"docs/production-crud-evidence.json":process.env.HUDDLE_PREVIEW_ORIGIN?"docs/preview-crud-evidence.json":"docs/hosted-crud-evidence.json", JSON.stringify(evidence, null, 2) + "\n");
  expect(cleanup, "Disposable test data cleanup").toEqual([]);
});

test("real manager browser lifecycle, persistence, visibility, and two-account isolation", async ({ page, browser }) => {
  await login(page, owner);
  const sessionCookies = (await page.context().cookies()).filter((c) => c.name.startsWith("sb-"));
  expect(sessionCookies.length).toBeGreaterThan(0); expect(sessionCookies.every((c) => c.httpOnly)).toBe(true);
  await page.reload(); await expect(page.getByRole("heading", { name: "Club workspace" })).toBeVisible();
  checks.push("password login, HttpOnly SSR cookies, browser refresh persistence");
  await page.getByRole("link", { name: "+ Create a club" }).click();
  await page.getByLabel("Club name", { exact: true }).fill(`${prefix} Draft`);
  await page.getByLabel("University", { exact: true }).selectOption(String(campus));
  await page.getByLabel("Tell students about your community").fill("Clearly identified disposable integration test. Not a real campus organization.");
  await chooseTag(page,"Computer Science");
  await page.getByRole("button", { name: "+ Add a meeting" }).click();
  await page.getByLabel("Day", { exact: true }).selectOption("2");
  await page.getByLabel("Start", { exact: true }).fill("18:00");
  await page.getByLabel("End (optional)", { exact: true }).fill("19:00");
  await page.getByLabel("Building (optional)").fill(`${prefix} Hall A`);
  await page.getByLabel("Room (optional)").fill("101");
  await page.getByRole("button", { name: "+ Add a link" }).click();
  await page.getByLabel("Label", { exact: true }).fill("Test website");
  await page.getByLabel("URL", { exact: true }).fill("https://example.com/huddle-test");
  await save(page);
  const created = await owner.client.from("club").select("club_id").eq("name", `${prefix} Draft`).single();
  expect(created.error).toBeNull(); const id = created.data!.club_id; clubs.push(id); await remember(); evidence.clubId = id;
  const assignments = await owner.client.from("club_manager").select("club_id,role").eq("club_id", id);
  expect(assignments.data).toEqual([{ club_id: id, role: "owner" }]);
  expect((await owner.client.rpc("club_document", { p_club_id: id })).data.categories[0].category_id).toBe(category);
  checks.push("browser club creation and automatic authorized ownership");
  expect((await anonymous.rpc("club_document", { p_club_id: id })).data).toBeNull();
  expect((await outsider.client.rpc("club_document", { p_club_id: id })).data).toBeNull();
  for (const table of ["meeting", "club_link", "club_category"]) {
    expect((await outsider.client.from(table).select("*").eq("club_id", id)).data).toEqual([]);
    expect((await anonymous.from(table).select("*").eq("club_id", id)).data).toEqual([]);
  }
  const attack = { university_id: campus, name: `${prefix} stolen`, description: "Not allowed", status: "active", categories: [], meetings: [], links: [] };
  expect((await outsider.client.rpc("save_club", { p_club_id: id, p_data: attack })).error?.code).toBe("42501");
  expect((await outsider.client.rpc("delete_club", { p_club_id: id })).error?.code).toBe("42501");
  expect((await anonymous.rpc("save_club", { p_club_id: id, p_data: attack })).error).not.toBeNull();
  expect((await anonymous.from("club").insert({ university_id: campus, name: `${prefix} denied` })).error).not.toBeNull();
  expect((await outsider.client.from("club_manager").insert({ club_id: id, manager_id: 1 })).error).not.toBeNull();
  const otherContext = await newTestContext(browser); const other = await otherContext.newPage();
  await login(other, outsider); await other.goto(`/manager/clubs/${id}`); await expect(other.getByRole("heading", { name: "We couldn’t find that page." })).toBeVisible();
  await otherContext.close();
  checks.push("anonymous writes denied; cross-manager read/write/delete/ownership takeover denied; draft associations private");

  await page.goto(`/manager/clubs/${id}`);
  await page.getByLabel("Club name", { exact: true }).fill(`${prefix} Updated`);
  await page.getByLabel("Tell students about your community").fill("Updated test description persisted to hosted PostgreSQL.");
  await page.getByRole("button",{name:"Remove Computer Science tag",exact:true}).click();
  await chooseTag(page,"Hiking");
  await page.getByLabel("Day", { exact: true }).selectOption("3");
  await page.getByLabel("Start", { exact: true }).fill("17:00");
  await page.getByLabel("End (optional)", { exact: true }).fill("18:30");
  await page.getByLabel("Building (optional)").fill(`${prefix} Hall B`);
  await page.getByLabel("Room (optional)").fill("202");
  await page.getByLabel("Label", { exact: true }).fill("Instagram (test)");
  await page.getByLabel("URL", { exact: true }).fill("https://example.com/huddle-test-updated");
  await save(page); await page.reload();
  await expect(page.getByRole("heading", { name: `${prefix} Updated` })).toBeVisible();
  let persisted = (await owner.client.rpc("club_document", { p_club_id: id })).data;
  expect(persisted.description).toBe("Updated test description persisted to hosted PostgreSQL.");
  expect(persisted.categories.map((c: { category_name: string }) => c.category_name)).toEqual(["Hiking"]);
  expect(persisted.meetings[0]).toMatchObject({ day_of_week: 3, start_time: "17:00:00", end_time: "18:30:00", building: `${prefix} Hall B`, room: "202" });
  expect(persisted.links[0].url).toBe("https://example.com/huddle-test-updated");
  checks.push("browser update of name/description, category assignment/removal, meeting/location/social changes persist after refresh");

  await page.goto(`/manager/clubs/${id}`);
  const png = await sharp({ create: { width: 64, height: 64, channels: 3, background: "#c8f169" } }).png().toBuffer();
  await page.getByLabel("Choose a logo").setInputFiles({ name: "huddle-test.png", mimeType: "image/png", buffer: png });
  await page.getByRole("button", { name: "Upload logo", exact: true }).click();
  await expect(page.getByText("Logo updated.", { exact: true })).toBeVisible();
  await page.reload(); await expect(page.getByRole("img", { name: "Current club logo" })).toBeVisible();
  await expect.poll(() => page.getByRole("img", { name: "Current club logo" }).evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const firstLogo = (await owner.client.from("club").select("logo_url").eq("club_id", id).single()).data!.logo_url;
  expect((await anonymous.storage.from("huddle-club-logos").download(firstLogo)).error).not.toBeNull();
  expect((await outsider.client.storage.from("huddle-club-logos").upload(`${id}/${randomUUID()}.webp`, Buffer.from("denied"), { contentType: "image/webp" })).error).not.toBeNull();
  expect((await outsider.client.rpc("set_club_logo", { p_club_id: id, p_path: null })).error?.code).toBe("42501");
  expect((await outsider.client.storage.from("huddle-club-logos").download(firstLogo)).error).not.toBeNull();
  await outsider.client.storage.from("huddle-club-logos").remove([firstLogo]);
  expect((await owner.client.storage.from("huddle-club-logos").download(firstLogo)).error).toBeNull();
  expect((await anonymous.storage.from("huddle-club-logos").upload(`${id}/${randomUUID()}.webp`, Buffer.from("denied"), { contentType: "image/webp" })).error).not.toBeNull();
  const replacement = await sharp({ create: { width: 64, height: 64, channels: 3, background: "#8ed8f8" } }).png().toBuffer();
  await page.getByLabel("Choose a logo").setInputFiles({ name: "huddle-replacement.png", mimeType: "image/png", buffer: replacement });
  await page.getByRole("button", { name: "Replace logo", exact: true }).click();
  await expect(page.getByText("Logo updated.", { exact: true })).toBeVisible();
  await page.reload();
  const secondLogo = (await owner.client.from("club").select("logo_url").eq("club_id", id).single()).data!.logo_url;
  expect(secondLogo).not.toBe(firstLogo);
  expect((await owner.client.storage.from("huddle-club-logos").list(String(id))).data?.map((o) => `${id}/${o.name}`)).toEqual([secondLogo]);
  checks.push("real private Storage upload, re-encoding, replacement, old-object cleanup, reload persistence, outsider denial");

  await page.getByLabel("Listing status").selectOption("active"); await save(page);
  expect((await anonymous.rpc("club_document", { p_club_id: id })).data.name).toBe(`${prefix} Updated`);
  const publicContext=await newTestContext(browser); const publicPage = await publicContext.newPage(); await publicPage.goto(`/clubs/${id}`);
  await expect(publicPage.getByRole("heading", { name: `${prefix} Updated` })).toBeVisible();
  await expect(publicPage.getByRole("img", { name: `${prefix} Updated logo` })).toBeVisible();
  await expect.poll(() => publicPage.getByRole("img", { name: `${prefix} Updated logo` }).evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const imageResponse = await fetch(`${testOrigin}/api/clubs/${id}/logo`,{headers:previewRequestHeaders(),redirect:"manual"}); expect(imageResponse.status).toBe(200); expect(imageResponse.headers.get("content-type")).toBe("image/webp"); expect(imageResponse.headers.get("cache-control")).toContain("no-store");
  await publicContext.close();
  expect((await anonymous.storage.from("huddle-club-logos").download(secondLogo)).error).toBeNull();
  checks.push("pending hidden; active club/profile/logo available anonymously");
  await page.goto(`/manager/clubs/${id}`); await page.getByRole("button", { name: "Remove meeting 1", exact: true }).click();
  await page.getByRole("button", { name: "Remove link 1", exact: true }).click(); await page.getByLabel("Listing status").selectOption("pending"); await page.getByRole("button",{name:"Remove Hiking tag",exact:true}).click();
  await save(page); persisted = (await owner.client.rpc("club_document", { p_club_id: id })).data;
  expect(persisted.meetings).toEqual([]); expect(persisted.links).toEqual([]); expect(persisted.categories).toEqual([]);
  checks.push("meeting deletion, location detachment, social link deletion, and category removal persist");
  await page.goto(`/manager/clubs/${id}`); await page.getByRole("button", { name: "Remove logo", exact: true }).click();
  await expect(page.getByText("Logo removed.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Delete club", exact: true }).click();
  await page.getByLabel("Type DELETE to confirm").fill("DELETE"); await page.getByRole("button", { name: "Permanently delete club" }).click();
  await expect(page).toHaveURL(/\/manager\?deleted=1$/);
  expect((await owner.client.rpc("club_document", { p_club_id: id })).data).toBeNull();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(/\/manager\/login$/); await page.goto("/manager"); await expect(page).toHaveURL(/\/manager\/login$/);
  checks.push("confirmed browser club deletion and sign-out; protected workspace rejects signed-out visitor");
});

test("real confirmation, recovery, and refresh; registration handles provider email restrictions", async ({ page }) => {
  await page.goto("/manager/register");
  await page.getByText("Create a password account instead", { exact: true }).click();
  const email = `huddle-test-${run}-registration@example.com`;
  const password = `Huddle!${randomUUID()}z7`;
  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(page.locator('[role="status"], .catalog-error[role="alert"]').first()).toBeVisible();
  evidence.registrationUiResult = await page.locator('[role="status"], .catalog-error[role="alert"]').first().textContent();
  const generated = await admin.auth.admin.generateLink({ type: "signup", email, password, options: { redirectTo: `${testOrigin}/auth/confirm` } });
  expect(generated.error).toBeNull();
  if (!generated.data.user || !generated.data.properties) throw new Error("Disposable confirmation generation failed.");
  const user = { id: generated.data.user.id, email, password, client: createClient(config.url, config.key, { auth: { persistSession: false, autoRefreshToken: false } }) };
  await admin.auth.admin.updateUserById(user.id, { user_metadata: { huddle_test: true, huddle_run: run } });
  users.push(user); await remember();
  const confirm = `/auth/confirm?token_hash=${encodeURIComponent(generated.data.properties.hashed_token)}&type=signup`;
  await page.goto(confirm); await expect(page).toHaveURL(/\/manager$/);
  await page.goto(confirm); await expect(page).toHaveURL(/\/manager\/login\?error=auth$/);
  checks.push("hosted signup confirmation token consumed once; replay denied");
  const recovery = await admin.auth.admin.generateLink({ type: "recovery", email }); expect(recovery.error).toBeNull();
  if (!recovery.data.properties) throw new Error("Disposable recovery generation failed.");
  await page.goto(`/auth/confirm?token_hash=${encodeURIComponent(recovery.data.properties.hashed_token)}&type=recovery`);
  await expect(page).toHaveURL(/\/manager\/reset-password$/);
  user.password = `Huddle!${randomUUID()}new8`;
  await page.getByLabel("Password", { exact: true }).fill(user.password); await page.getByLabel("Confirm password").fill(user.password);
  await page.getByRole("button", { name: "Update password", exact: true }).click(); await expect(page).toHaveURL(/\/manager\?password=updated$/);
  checks.push("real hosted recovery token, password update, and subsequent password sign-in");
  await page.getByRole("button", { name: "Sign out", exact: true }).click(); await login(page, user);
  const allCookies = await page.context().cookies();
  const parts = allCookies.filter((c) => /^sb-.*-auth-token(\.\d+)?$/.test(c.name)).sort((a,b) => a.name.localeCompare(b.name));
  const encoded = parts.map((c) => c.value).join("");
  expect(encoded.startsWith("base64-")).toBe(true);
  const session = JSON.parse(Buffer.from(encoded.slice(7), "base64url").toString());
  session.expires_at = Math.floor(Date.now() / 1000) - 60;
  const value = "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url");
  await page.context().clearCookies();
  await authorizePreviewContext(page.context());
  const base = parts[0].name.replace(/\.\d+$/, "");
  const chunks = value.match(/.{1,3000}/g)!;
  await page.context().addCookies(chunks.map((chunk,i) => ({ name: chunks.length > 1 ? `${base}.${i}` : base, value: chunk, domain: new URL(testOrigin).hostname, path: "/", secure: testOrigin.startsWith("https:"), httpOnly: true, sameSite: "Lax" as const })));
  await page.goto("/manager"); await expect(page.getByRole("heading", { name: "Club workspace" })).toBeVisible();
  const refreshed = (await page.context().cookies()).filter((c) => c.name.startsWith(base)).sort((a,b) => a.name.localeCompare(b.name)).map((c) => c.value).join("");
  const refreshedSession = JSON.parse(Buffer.from(refreshed.slice(7), "base64url").toString());
  expect(refreshedSession.refresh_token!==session.refresh_token).toBe(true);
  checks.push("expired-session metadata triggers real refresh-token rotation through Next proxy and persists SSR session");
});

test("public discovery uses the real labeled demonstration record", async ({ page }) => {
  await page.goto("/find-clubs");
  await page.getByRole("combobox", { name: "Your university" }).fill("sdsu");
  await page.getByRole("option", { name: /San Diego State/ }).click();
  await expect(page.getByRole("heading", { name: "Huddle Demonstration Club — Test Data", exact: true })).toBeVisible();
  await expect(page.getByText("Demonstration · not a verified club", { exact: true })).toBeVisible();
  await page.getByLabel("Search interests", { exact: true }).fill("Computer Science");
  await page.getByRole("option").filter({hasText:"Computer Science"}).click();
  await page.locator(".discovery-availability > summary").click();
  await page.getByRole("button", { name: "Tuesday, time slot 1", exact: true }).click();
  await page.getByLabel("From", { exact: true }).fill("18:00");
  await page.getByLabel("To", { exact: true }).fill("19:00");
  await page.getByRole("heading", { name: "Huddle Demonstration Club — Test Data", exact: true }).getByRole("link").click();
  await expect(page.getByText("Demonstration record · This is test data, not a verified campus organization.", { exact: true })).toBeVisible();
  await expect(page.getByText("HUDDLE DEMO — fictional meeting location · Example only", { exact: true })).toBeVisible();
  checks.push("real anonymous campus autocomplete, category/schedule filtering, and labeled demonstration profile");
});

test("Google entry point preserves provider-disabled and canceled-login boundaries", async ({ page }) => {
  const canceled = await fetch(`${testOrigin}/auth/callback?error=access_denied&error_description=untrusted-text&next=https://attacker.example`, { redirect:"manual", headers: previewRequestHeaders() });
  expect(canceled.status).toBe(307);
  expect(canceled.headers.get("location")).toBe(`${testOrigin}/manager/login?error=oauth`);
  expect(canceled.headers.get("referrer-policy")).toBe("no-referrer");
  const settings = await fetch(`${config.url}/auth/v1/settings`, { headers: { apikey: config.key } }).then((response) => response.json());
  evidence.googleProviderEnabled = settings.external?.google === true;
  evidence.googleLoginCompleted = false;
  if (settings.external?.google !== true) {
    await page.goto("/manager/login");
    await page.getByRole("button", { name: "Continue with Google", exact: true }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Google sign-in is not available yet." })).toBeVisible();
    checks.push("real disabled Google provider handled without redirect or ownership mutation; canceled OAuth returns fixed safe origin");
  } else {
    checks.push("Google provider enabled; fixed-origin cancellation verified; account-owner consent still required for full Google verification");
  }
});

test("searchable tags persist, reuse atomically, enforce limits and keep pending origins private", async ({ page, browser }) => {
  const suffix=run.slice(0,8), customName=`Robotics Teams ${suffix}`;
  await login(page,owner); await page.getByRole("link",{name:"+ Create a club"}).click();
  await page.getByLabel("Club name",{exact:true}).fill(`${prefix} Tag Origin`);
  await page.getByLabel("University",{exact:true}).selectOption(String(campus));
  await chooseTag(page,"Computer Science");
  await page.getByRole("combobox",{name:"Search or create tags",exact:true}).fill("robotics");
  await expect(page.getByRole("option").filter({hasText:"Official Huddle"}).first()).toBeVisible();
  await page.getByRole("combobox",{name:"Search or create tags",exact:true}).press("Escape");
  await createTag(page,customName);
  expect((await anonymous.from("category").select("category_id").eq("normalized_name",customName.toLowerCase())).data).toEqual([]);
  await save(page);
  const created=await owner.client.from("club").select("club_id").eq("name",`${prefix} Tag Origin`).single();
  expect(created.error).toBeNull(); const id=created.data!.club_id; clubs.push(id); clubOwners.set(id,owner); await remember();
  const saved=(await owner.client.rpc("club_document",{p_club_id:id})).data;
  const custom=saved.categories.find((t:{tag_origin:string})=>t.tag_origin==='custom');
  expect(custom.category_name).toBe(customName); expect(custom.origin_club_name).toBeNull();
  const search=await fetch(`${testOrigin}/api/tags?q=${encodeURIComponent(customName)}`,{headers:previewRequestHeaders(),redirect:"manual"});
  const result=await search.json(); expect(result.tags[0].tag_origin).toBe("custom"); expect(result.tags[0].origin_club_name).toBeNull();
  expect(JSON.stringify(result)).not.toContain(`${prefix} Tag Origin`);
  expect((await anonymous.from("category").select("origin_club_id")).error?.code).toBe("42501");
  expect((await owner.client.from("category").update({category_name:"Forged Official"}).eq("category_id",category)).error?.code).toBe("42501");
  await page.goto(`/manager/clubs/${id}`); await page.reload();
  await expect(page.getByRole("button",{name:`Remove ${customName} tag`,exact:true})).toBeVisible();
  await page.getByRole("combobox",{name:"Search or create tags",exact:true}).fill(`  ${customName.toUpperCase()}  `);
  await expect(page.getByRole("option").filter({hasText:customName}).first()).toBeVisible();
  await expect(page.getByRole("option").filter({hasText:"Create “"})).toHaveCount(0);
  await page.getByRole("combobox",{name:"Search or create tags",exact:true}).press("Escape");
  await createTag(page,`Makers A ${suffix}`); await createTag(page,`Makers B ${suffix}`);
  await page.getByRole("combobox",{name:"Search or create tags",exact:true}).fill(`Makers C ${suffix}`);
  await expect(page.getByRole("option").filter({hasText:`Create “Makers C ${suffix}”`}).getByRole("button")).toBeDisabled();
  await page.getByRole("combobox",{name:"Search or create tags",exact:true}).press("Escape");
  for (const name of ["Robotics","Dance","Hiking","Music"]) await chooseTag(page,name);
  await expect(page.getByText("8-tag limit reached. Remove a tag to add another.",{exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Remove Music tag",exact:true}).click();
  await page.getByRole("button",{name:`Remove Makers A ${suffix} tag`,exact:true}).click();
  await page.getByRole("button",{name:`Remove Makers B ${suffix} tag`,exact:true}).click();
  await save(page);
  const base={university_id:campus,name:`${prefix} Tag Origin`,description:"",status:"pending",categories:[category],custom_tags:[],meetings:[],links:[]};
  const official=(await anonymous.rpc("tag_catalog",{p_origin:"official"})).data;
  expect(official.length).toBe(70);
  expect((await owner.client.rpc("save_club",{p_club_id:id,p_data:{...base,categories:official.slice(0,9).map((t:{category_id:number})=>t.category_id)}})).error).not.toBeNull();
  expect((await owner.client.rpc("save_club",{p_club_id:id,p_data:{...base,status:"active",categories:[],custom_tags:[`Invalid ${suffix}`]}})).error?.message).toContain("official Huddle tag");
  expect((await outsider.client.rpc("save_club",{p_club_id:id,p_data:{...base,custom_tags:[`Unauthorized ${suffix}`]}})).error?.code).toBe("42501");
  const second=await outsider.client.rpc("save_club",{p_club_id:null,p_data:{...base,name:`${prefix} Reusing Tags`,categories:[category,custom.category_id]}});
  expect(second.error).toBeNull(); const otherId=second.data; clubs.push(otherId); clubOwners.set(otherId,outsider); await remember();
  expect((await anonymous.from("category").select("category_id").eq("normalized_name",customName.toLowerCase())).data).toHaveLength(1);
  const shared=`Shared Makers ${suffix}`;
  const concurrent=await Promise.all([
    owner.client.rpc("save_club",{p_club_id:id,p_data:{...base,custom_tags:[shared]}}),
    outsider.client.rpc("save_club",{p_club_id:otherId,p_data:{...base,name:`${prefix} Reusing Tags`,custom_tags:[`  ${shared.toUpperCase()}  `]}}),
  ]);
  expect(concurrent.every((r)=>!r.error)).toBe(true);
  expect((await anonymous.from("category").select("category_id").eq("normalized_name",shared.toLowerCase())).data).toHaveLength(1);
  const ids=(await owner.client.rpc("club_document",{p_club_id:id})).data.categories.filter((t:{tag_origin:string})=>t.tag_origin==='custom').map((t:{category_id:number})=>t.category_id);
  await owner.client.rpc("save_club",{p_club_id:id,p_data:{...base,status:"active",categories:[category,...ids]}});
  const discovered=await anonymous.rpc("search_clubs",{p_university_id:campus,p_query:shared}); expect(discovered.data.clubs.some((c:{club_id:number})=>c.club_id===id)).toBe(true);
  const studentContext=await newTestContext(browser); const student=await studentContext.newPage();
  await student.goto("/find-clubs"); await student.getByRole("combobox",{name:"Your university"}).fill("sdsu");
  await student.getByRole("option",{name:/San Diego State/}).click(); await student.getByLabel("Search for a specific club").fill(shared);
  await expect(student.getByRole("heading",{name:`${prefix} Tag Origin`,exact:true})).toBeVisible();
  await expect(student.getByText(shared,{exact:true}).first()).toBeVisible(); await studentContext.close();
  await page.goto(`/manager/clubs/${id}`); await page.getByRole("combobox",{name:"Search or create tags",exact:true}).fill(shared);
  await expect(page.getByRole("option").filter({hasText:shared}).first()).toBeVisible();
  await page.screenshot({path:process.env.HUDDLE_PRODUCTION_ORIGIN?"docs/screenshots/production/tags-manager-desktop.png":"docs/screenshots/tags-manager-desktop.png",fullPage:true});
  await page.getByRole("combobox",{name:"Search or create tags",exact:true}).press("Escape");
  await page.setViewportSize({width:390,height:844});
  await page.getByRole("combobox",{name:"Search or create tags",exact:true}).scrollIntoViewIfNeeded();
  await page.getByRole("combobox",{name:"Search or create tags",exact:true}).fill("robotics");
  await expect(page.getByRole("option").filter({hasText:"Robotics"}).first()).toBeVisible();
  await page.screenshot({path:process.env.HUDDLE_PRODUCTION_ORIGIN?"docs/screenshots/production/tags-manager-mobile.png":"docs/screenshots/tags-manager-mobile.png",fullPage:true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  await page.getByRole("combobox",{name:"Search or create tags",exact:true}).press("Escape");
  await page.getByRole("button",{name:`Remove ${shared} tag`,exact:true}).click(); await save(page);
  expect((await owner.client.rpc("club_document",{p_club_id:id})).data.categories.every((t:{tag_origin:string})=>t.tag_origin==='official')).toBe(true);
  checks.push("searchable official/custom tags, atomic draft creation, private provenance, no duplicates, 8/3 limits, official publication requirement, reuse, concurrent creation, discovery and refreshed removal verified");
});

test("deployed UI navigation and one/multiple club layouts use real sessions",async({page,browser})=>{
  const folder=process.env.HUDDLE_PRODUCTION_ORIGIN?"docs/screenshots/production":"docs/screenshots/ui-preview";await mkdir(folder,{recursive:true});
  const visitorContext=await newTestContext(browser);const visitor=await visitorContext.newPage();
  for(const [device,viewport] of [["desktop",{width:1440,height:1000}],["mobile",{width:390,height:844}]] as const){
    await visitor.setViewportSize(viewport);
    for(const [path,name] of [["/","homepage"],["/find-clubs","finder"]]){
      await visitor.goto(path);await expect(visitor.getByRole("link",{name:"Manage a Club",exact:true})).toHaveAttribute("href","/manager/login");
      await expect(visitor.getByRole("link",{name:"Manage Club",exact:true})).toHaveCount(0);
      await visitor.getByRole("navigation",{name:"Main navigation"}).screenshot({path:`${folder}/${name}-anonymous-${device}.png`,scale:"css"});
    }
  }
  await visitor.getByRole("link",{name:"Manage a Club",exact:true}).click();await expect(visitor).toHaveURL(/\/manager\/login$/);await visitorContext.close();
  const user=await account("workspace");await login(page,user);
  for(const [device,viewport] of [["desktop",{width:1440,height:1000}],["mobile",{width:390,height:844}]] as const){
    await page.setViewportSize(viewport);
    for(const [path,name] of [["/","homepage"],["/find-clubs","finder"]]){
      const response=await page.goto(path);expect(await response!.text()).toMatch(/>Manage Club<\/a>/);
      await expect(page.getByRole("link",{name:"Manage Club",exact:true})).toHaveAttribute("href","/manager");
      await page.reload();await expect(page.getByRole("link",{name:"Manage Club",exact:true})).toBeVisible();
      await page.getByRole("navigation",{name:"Main navigation"}).screenshot({path:`${folder}/${name}-authenticated-${device}.png`,scale:"css"});
    }
    await page.getByRole("link",{name:"Manage Club",exact:true}).click();await expect(page).toHaveURL(/\/manager$/);
  }
  await page.setViewportSize({width:1440,height:1000});
  const ids:number[]=[];
  for(const title of ["Workspace One","Workspace Two"]){
    await page.getByRole("link",{name:"+ Create a club",exact:true}).click();await page.getByLabel("Club name",{exact:true}).fill(`${prefix} ${title}`);
    await page.getByLabel("University",{exact:true}).selectOption(String(campus));
    await page.getByLabel("Tell students about your community").fill("Disposable deployed UI verification record. Not a real campus organization.");
    await chooseTag(page,"Computer Science");await save(page);
    const created=await user.client.from("club").select("club_id").eq("name",`${prefix} ${title}`).single();expect(created.error).toBeNull();
    const id=created.data!.club_id;ids.push(id);clubs.push(id);clubOwners.set(id,user);await remember();
    for(const [device,viewport] of [["desktop",{width:1440,height:1000}],["mobile",{width:390,height:844}]] as const){
      await page.setViewportSize(viewport);await page.goto("/manager");await expect(page.locator(".workspace-card")).toHaveCount(ids.length);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      expect(await page.getByRole("heading",{name:"Club workspace",exact:true}).evaluate(e=>parseFloat(getComputedStyle(e).fontSize))).toBeLessThanOrEqual(42);
      await page.evaluate(async()=>{await document.fonts.ready;window.scrollTo({top:0,behavior:"instant"});});
      await page.screenshot({path:`${folder}/workspace-${ids.length===1?"one":"multiple"}-${device}.png`,fullPage:true,scale:"css"});
    }
  }
  await page.getByRole("link",{name:`Edit club → ${prefix} Workspace One`,exact:true}).click();await expect(page).toHaveURL(new RegExp(`/manager/clubs/${ids[0]}$`));
  await page.getByLabel("Club name",{exact:true}).fill(`${prefix} Workspace Edited`);await save(page);await page.reload();await expect(page.getByRole("heading",{name:`${prefix} Workspace Edited`,exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Sign out",exact:true}).click();await expect(page).toHaveURL(/\/manager\/login$/);await page.goto("/");await expect(page.getByRole("link",{name:"Manage a Club",exact:true})).toBeVisible();
  checks.push("real deployed anonymous/authenticated homepage and finder labels, SSR initial label, refresh persistence, Manage Club/sign-in links, responsive one/two club screenshots, Create/Edit/Sign Out verified");
});
