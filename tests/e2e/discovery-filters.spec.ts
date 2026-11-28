import { test, expect, type Page } from "@playwright/test";
import {mkdir} from "node:fs/promises";
import {execFileSync} from "node:child_process";
import {build} from "esbuild";
const folder="docs/screenshots/discovery-filters";
const input=(p:Page)=>p.getByRole("combobox",{name:"Search interests",exact:true});
async function campus(p:Page){
  await p.goto("/find-clubs");await p.getByRole("combobox",{name:"Your university"}).fill("sdsu");await p.getByRole("option",{name:/San Diego State/}).click();
  await expect(p.getByText("2 communities found",{exact:true})).toBeVisible();
  if(await p.getByRole("button",{name:/^Filters/}).isVisible())await p.getByRole("button",{name:/^Filters/}).click();
}
async function select(p:Page,q:string,name:string){await input(p).fill(q);await p.getByRole("option").filter({hasText:name}).click();}
test.beforeAll(async()=>{await mkdir(folder,{recursive:true});});
test("search appears over sidebar, keyboard/chips preserve filters and responsive bounds",async({page})=>{
  for(const [device,width,height] of [["desktop",1440,1000],["tablet",820,1180],["mobile",390,844]] as const){
    await page.setViewportSize({width,height});await campus(page);
    await select(page,"artificial","Artificial Intelligence");
    await expect(page.getByRole("heading",{name:"No clubs match yet."})).toBeVisible();
    await input(page).fill("software");const option=page.getByRole("option").filter({hasText:"Software Development"});await expect(option).toBeVisible();
    // Typing is not an active filter; the existing selected chip remains the only category.
    await expect(page.getByLabel("Selected preferences")).toContainText("Artificial Intelligence");
    await expect(page.getByLabel("Selected preferences")).not.toContainText("Software Development");
    const box=await page.locator('.discovery-popover').boundingBox();expect(box!.y).toBeGreaterThanOrEqual(0);expect(box!.y+box!.height).toBeLessThanOrEqual(height);
    expect(await page.locator('.discovery-popover').evaluate(el=>el.parentElement===document.body)).toBe(true);
    expect(await option.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
    await page.screenshot({path:`${folder}/after-${device}.png`,fullPage:true,scale:"css"});
    await input(page).press("ArrowDown");await input(page).press("ArrowUp");await expect(input(page)).toHaveAttribute("aria-activedescendant",/interest-option-/);await input(page).press("Enter");
    await expect(page.getByRole("button",{name:"Remove Software Development filter",exact:true})).toBeVisible();
    await input(page).fill("software");await expect(page.getByRole("option")).toHaveCount(0);await expect(page.getByRole("status").filter({hasText:"No matching interests"})).toBeVisible();
    await input(page).press("Escape");await expect(input(page)).toHaveAttribute("aria-expanded","false");
    await input(page).fill("not-a-real-interest");await expect(page.getByText(/No matching interests/)).toBeVisible();await page.getByRole("heading",{name:"Club results",exact:true}).click();await expect(input(page)).toHaveAttribute("aria-expanded","false");
    await page.getByRole("button",{name:"Remove Software Development filter",exact:true}).click();await page.getByRole("button",{name:"Clear",exact:true}).click();
    await expect(page.getByText("2 communities found",{exact:true})).toBeVisible();
    await select(page,"computer","Computer Science");await expect(page.getByText("1 community found",{exact:true})).toBeVisible();
    await select(page,"hiking","Hiking");await expect(page.getByText("2 communities found",{exact:true})).toBeVisible();
    await page.getByRole("button",{name:"Reset all",exact:true}).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});
test("categories and availability retain values while collapsed; errors retry",async({page})=>{
  await campus(page);await page.getByText("Browse by category",{exact:false}).click();
  await expect(page.locator('.discovery-group')).toHaveCount(8);
  await page.locator('.discovery-group summary').filter({hasText:'Technology & Computing'}).click();
  await page.getByRole('button',{name:'Computer Science',exact:true}).click();await expect(page.getByText("1 community found",{exact:true})).toBeVisible();
  await page.locator('.discovery-group summary').filter({hasText:'Technology & Computing'}).click();await page.getByText("Browse by category",{exact:false}).click();
  await expect(page.getByRole('button',{name:'Remove Computer Science filter',exact:true})).toBeVisible();
  const availability=page.locator('.discovery-availability > summary');await availability.click();
  await page.getByRole('button',{name:'Tuesday, time slot 1',exact:true}).click();await page.getByLabel('From',{exact:true}).fill('18:00');await page.getByLabel('To',{exact:true}).fill('19:30');
  await page.getByRole('button',{name:'+ Add another time slot',exact:true}).click();await page.getByRole('button',{name:'Saturday, time slot 2',exact:true}).click();
  await availability.click();await expect(availability).toContainText('2 active');await availability.click();await expect(page.getByLabel('From',{exact:true}).first()).toHaveValue('18:00');await expect(page.getByRole('button',{name:'Tuesday, time slot 1',exact:true})).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'Remove time slot 2',exact:true}).click();await page.getByRole('button',{name:'Reset all',exact:true}).click();
  await page.route('**/api/categories',r=>r.fulfill({status:503,json:{error:'Interests unavailable.'}}));await page.reload();
  await page.getByRole('combobox',{name:'Your university'}).fill('sdsu');await page.getByRole('option',{name:/San Diego State/}).click();if(await page.getByRole('button',{name:/^Filters/}).isVisible())await page.getByRole('button',{name:/^Filters/}).click();
  await input(page).fill('software');await expect(page.getByRole('alert').filter({hasText:'Interests unavailable.'})).toContainText('Interests unavailable.');await page.unroute('**/api/categories');await page.getByRole('button',{name:'Try again',exact:true}).click();await expect(page.getByRole('option').filter({hasText:'Software Development'})).toBeVisible();
});
test("capture baseline from committed finder source with isolated demo backend",async({page,request})=>{
  const source=execFileSync('git',['show','d84b1dd:components/club-finder.tsx'],{encoding:'utf8'}).replace('export function ClubFinder','function ClubFinder').replace('import { ClubCard } from "@/components/club-card";', 'function ClubCard(){return <div>Baseline club card omitted; filter-only capture</div>;}');
  const bundle=await build({stdin:{contents:source+'\nimport {createRoot} from "react-dom/client";createRoot(document.getElementById("baseline")!).render(<ClubFinder demo />);',resolveDir:process.cwd(),loader:'tsx'},bundle:true,write:false,jsx:'automatic',tsconfig:'tsconfig.json',define:{'process.env.NODE_ENV':'"production"'}});
  const html=await(await request.get('/')).text();const css=html.match(/<link[^>]*rel="stylesheet"[^>]*>/g)?.join('')??'';
  await page.route('**/baseline-finder',r=>r.fulfill({contentType:'text/html',body:`<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">${css}</head><body><main class="finder-page"><div id="baseline"></div></main></body></html>`}));
  for(const [device,width,height] of [["desktop",1440,1000],["tablet",820,1180],["mobile",390,844]] as const){await page.setViewportSize({width,height});await page.goto('/baseline-finder');await page.addScriptTag({content:bundle.outputFiles[0].text});await page.getByRole('combobox',{name:'Your university'}).fill('sdsu');await page.getByRole('option',{name:/San Diego State/}).click();if(await page.getByRole('button',{name:/^Filters/}).isVisible())await page.getByRole('button',{name:/^Filters/}).click();await page.getByLabel('Search interests',{exact:true}).fill('software');await page.screenshot({path:`${folder}/before-${device}.png`,fullPage:true,scale:'css'});}
});
test('popover flips, follows sidebar scroll, ranks aliases; pagination and university reset',async({page,request})=>{
  await page.setViewportSize({width:1440,height:650});await campus(page);
  await input(page).fill('AI');await expect(page.getByRole('option').first()).toContainText('Artificial Intelligence');await input(page).press('Escape');
  // Put the input near the viewport bottom without triggering browser focus scrolling.
  await page.evaluate(()=>{const r=document.querySelector('#interest-search')!.getBoundingClientRect();window.scrollBy(0,r.bottom-innerHeight+80);});
  await input(page).fill('software');await expect(page.getByRole('option').filter({hasText:'Software Development'})).toBeVisible();
  let field=await input(page).boundingBox(), popup=await page.locator('.discovery-popover').boundingBox();expect(popup!.y+popup!.height).toBeLessThanOrEqual(field!.y);
  await page.locator('.catalog-sidebar').evaluate(el=>el.scrollTop=30);
  await expect.poll(async()=>{field=await input(page).boundingBox();popup=await page.locator('.discovery-popover').boundingBox();return Math.abs(popup!.y+popup!.height-field!.y);}).toBeLessThan(8);
  await input(page).press('Escape');await page.setViewportSize({width:1440,height:1000});await campus(page);
  // Isolated 13-result fixture for pagination; hosted catalog intentionally has only two clubs.
  const baseline=await(await request.get('/api/clubs?university=1')).json();
  await page.route('**/api/clubs?*',route=>{const pageNumber=Number(new URL(route.request().url()).searchParams.get('page'));return route.fulfill({json:{...baseline,total:13,page:pageNumber,clubs:[{...baseline.clubs[0],club_id:pageNumber,name:`Fixture page ${pageNumber}`} ]}});});
  await page.getByLabel('Search for a specific club').fill('fixture');await expect(page.getByRole('heading',{name:'Fixture page 1'})).toBeVisible();await page.getByRole('button',{name:'Next',exact:true}).click();await expect(page.getByRole('heading',{name:'Fixture page 2'})).toBeVisible();
  await select(page,'computer','Computer Science');await expect(page.getByText('Page 1 of 2',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Reset all',exact:true}).click();await expect(input(page)).toHaveValue('');
  await page.unroute('**/api/clubs?*');await page.getByRole('combobox',{name:'Your university'}).fill('ucla');await page.getByRole('option',{name:/Los Angeles/}).click();await expect(page.getByLabel('Search for a specific club')).toHaveValue('');await expect(page.getByLabel('Selected preferences')).toHaveCount(0);await expect(page.getByRole('heading',{name:'No clubs match yet.'})).toBeVisible();
});
