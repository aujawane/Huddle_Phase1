import { test, expect, type Page } from "@playwright/test";
import { build } from "esbuild";
import { mkdir } from "node:fs/promises";
import path from "node:path";
let bundle: string;
test.beforeAll(async()=>{
  const result=await build({entryPoints:[path.resolve("tests/fixtures/tag-selector.tsx")],bundle:true,write:false,jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},tsconfig:"tsconfig.json"});
  bundle=result.outputFiles[0].text;
  await mkdir("docs/screenshots",{recursive:true});
});
test.beforeEach(async({page,request})=>{
  const homepage=await (await request.get("/")).text();
  const css=homepage.match(/<link[^>]*rel="stylesheet"[^>]*>/g)?.join("")??"";
  await page.route("**/tag-selector-fixture",route=>route.fulfill({contentType:"text/html",body:`<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1">${css}</head><body><div id="fixture"></div></body></html>`}));
  await page.goto("/tag-selector-fixture"); await page.addScriptTag({content:bundle});
});
const input=(page:Page)=>page.getByRole("combobox",{name:"Search or create tags",exact:true});
async function choose(page:Page,name:string) {
  await input(page).fill(name); await page.getByRole("option").filter({hasText:name}).first().getByRole("button").click();
}
async function create(page:Page,name:string) {
  await input(page).fill(name); await page.getByRole("option").filter({hasText:`Create “${name}”`}).getByRole("button").click();
}
test("tag suggestions, keyboard, provenance, duplicate prevention and removal",async({page})=>{
  await input(page).focus();
  await expect(page.getByText("Suggested official tags",{exact:true})).toBeVisible();
  expect(await page.getByRole("listbox").getByRole("option").count()).toBeLessThanOrEqual(12);
  await input(page).fill("robotics");
  await expect(page.getByRole("option").filter({hasText:"Robotics Competitions"})).toContainText("Club-created · Demo Robotics Collective");
  await expect(page.getByRole("option").filter({hasText:"Official Huddle"})).toContainText("Robotics");
  await expect(page.locator("mark").first()).toHaveText(/robotics/i);
  await input(page).press("ArrowDown");
  await expect(input(page)).toHaveAttribute("aria-activedescendant", /option-1$/);
  await input(page).press("ArrowUp");
  await expect(input(page)).toHaveAttribute("aria-activedescendant", /option-0$/);
  await input(page).press("Enter");
  await expect(page.getByRole("button",{name:"Remove Robotics tag",exact:true})).toBeVisible();
  await input(page).fill("  ROBOTICS  ");
  await expect(page.getByRole("option").filter({hasText:"Official Huddle"})).toBeVisible();
  await expect(page.getByRole("option").filter({hasText:"Create “"})).toHaveCount(0);
  await input(page).press("Escape"); await expect(input(page)).toHaveAttribute("aria-expanded","false");
  await choose(page,"Robotics Competitions");
  await create(page,"Campus Makers");
  await expect(page.getByRole("button",{name:"Remove Campus Makers tag"})).toContainText("Club-created · new");
  await input(page).fill("robotics"); await expect(page.getByRole("option").filter({hasText:"Official Huddle"})).toBeVisible();
  await page.screenshot({path:`docs/screenshots/tags-selector-${test.info().project.name}-demo.png`,fullPage:true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await input(page).press("Escape"); await page.getByRole("button",{name:"Remove Campus Makers tag"}).click();
  await expect(page.getByRole("button",{name:"Remove Campus Makers tag"})).toHaveCount(0);
});
test("tag limits, publication requirement and category browsing",async({page})=>{
  await page.getByLabel("Profile status").selectOption("active");
  await expect(page.getByText("Active clubs need at least one official Huddle tag.",{exact:true})).toBeVisible();
  await choose(page,"Computer Science");
  await expect(page.getByText("Active clubs need at least one official Huddle tag.",{exact:true})).toHaveCount(0);
  for(const name of ["Makers Alpha","Makers Beta","Makers Gamma"]) await create(page,name);
  await input(page).fill("Makers Delta");
  await expect(page.getByRole("option").filter({hasText:"Create “Makers Delta”"}).getByRole("button")).toBeDisabled();
  for(const name of ["Robotics","Hiking","Music","Dance"]) await choose(page,name);
  await expect(page.getByText("8-tag limit reached. Remove a tag to add another.",{exact:true})).toBeVisible();
  await input(page).fill("Physics"); await expect(page.getByRole("option").filter({hasText:"Physics"}).getByRole("button")).toBeDisabled();
  await input(page).press("Escape"); await page.getByRole("button",{name:"Remove Dance tag"}).click();
  await input(page).fill(""); await input(page).focus(); await page.getByRole("button",{name:"Browse categories"}).click();
  await expect(page.getByLabel("Category group").locator("option")).toHaveCount(9);
  await page.getByLabel("Category group").selectOption({label:"Arts & Media"});
  await expect(page.getByRole("option").filter({hasText:"Filmmaking"})).toBeVisible();
});
test("tag search error retries and malformed names cannot be created",async({page})=>{
  await page.route("**/api/tags?*",route=>route.fulfill({status:503,json:{error:"Tag search is temporarily unavailable."}}));
  await input(page).fill("robotics"); await expect(page.getByRole("alert")).toContainText("Tag search is temporarily unavailable.");
  await page.unroute("**/api/tags?*"); await page.getByRole("button",{name:"Try again"}).click();
  await expect(page.getByRole("option").filter({hasText:"Official Huddle"})).toBeVisible();
  await input(page).fill("<script>"); await expect(page.getByText("Use letters, numbers, spaces, and simple tag punctuation.",{exact:true})).toBeVisible();
  await expect(page.getByRole("option").filter({hasText:"Create “"})).toHaveCount(0);
});
