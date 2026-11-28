import {test,expect} from '../hosted/fixtures';
import type {Page} from '@playwright/test';
import type {Club,Category,SearchResult} from '../../lib/types';
import {mkdir,writeFile} from 'node:fs/promises';
const production=Boolean(process.env.HUDDLE_PRODUCTION_ORIGIN);
const folder=production?'docs/screenshots/production':'docs/screenshots/discovery-preview';
const search=(p:Page)=>p.getByRole('combobox',{name:'Search interests',exact:true});
const checks:string[]=[];
const counts:Record<string,number>={};
async function campus(p:Page){
  await p.goto('/find-clubs');await p.getByRole('combobox',{name:'Your university'}).fill('sdsu');await p.getByRole('option',{name:/San Diego State/}).click();await expect(p.getByText(/\d+ communit(y|ies) found/)).toBeVisible();
  if(await p.getByRole('button',{name:/^Filters/}).isVisible())await p.getByRole('button',{name:/^Filters/}).click();
}
async function choose(p:Page,query:string,name:string){await search(p).fill(query);await p.getByRole('option').filter({hasText:name}).click();}
async function result(p:Page,change:()=>Promise<unknown>){const next=p.waitForResponse(r=>r.url().includes('/api/clubs?')&&r.status()===200);await change();const response=await next;const data:SearchResult=await response.json();expect(data.demo).toBe(false);await expect(p.getByText(`${data.total} ${data.total===1?'community':'communities'} found`,{exact:true})).toBeVisible();return {data,params:new URL(response.url()).searchParams};}
test.beforeAll(async()=>{await mkdir(folder,{recursive:true});});
test.afterAll(async()=>{await writeFile(production?'docs/production-discovery-results.json':'docs/discovery-preview-test-results.json',JSON.stringify({checkedAt:new Date().toISOString(),origin:process.env.HUDDLE_PRODUCTION_ORIGIN??process.env.HUDDLE_PREVIEW_ORIGIN,backend:'yftlnxqiqthfzeawxvzb',mode:'anonymous public reads; no hosted mutations',checks,counts,pagination:'Actual small catalog checked; Next/Previous separately exercised with isolated 13-result response fixture on deployed UI.'},null,2)+'\n');});
for(const [device,width,height] of [['desktop',1440,1000],['tablet',820,1180],['mobile',390,844]] as const){
 test(`${device}: real suggestions, keyboard, chips, placement and disclosures`,async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width,height});await campus(page);
  const categories:Category[]=await(await page.request.get('/api/categories')).json();expect(categories).toHaveLength(70);expect(categories.every(t=>t.tag_origin==='official'&&t.tag_status==='active')).toBe(true);
  await choose(page,'artificial','Artificial Intelligence');
  await expect(page.getByRole('button',{name:'Remove Artificial Intelligence filter',exact:true})).toBeVisible();
  // Bring the field into view as a student would, leaving ample space below it.
  await search(page).evaluate(el=>el.scrollIntoView({block:'center'}));
  const requests:string[]=[];page.on('request',r=>{if(r.url().includes('/api/clubs?'))requests.push(r.url());});
  // Wait for the selected-interest query, then prove draft typing adds no request.
  await expect(page.getByText(/\d+ communit(y|ies) found/)).toBeVisible();requests.length=0;
  await search(page).fill('software');await expect(page.getByRole('option').filter({hasText:'Software Development'})).toBeVisible();await page.waitForTimeout(400);expect(requests).toHaveLength(0);
  const inputBox=await search(page).boundingBox(),popup=await page.locator('.discovery-popover').boundingBox();expect(Math.abs(popup!.y-inputBox!.y-inputBox!.height-6)).toBeLessThan(2);
  expect(await page.locator('.discovery-popover').evaluate(el=>el.parentElement===document.body)).toBe(true);
  expect(await page.getByRole('option').first().evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
  await page.screenshot({path:`${folder}/software-${device}.png`,fullPage:false,scale:'css'});
  await search(page).press('ArrowDown');await search(page).press('ArrowUp');await expect(search(page)).toHaveAttribute('aria-activedescendant',/interest-option-/);
  const selected=await result(page,()=>search(page).press('Enter'));expect(selected.params.get('categories')).toContain(String(categories.find(t=>t.category_name==='Software Development')!.category_id));
  await expect(page.getByRole('button',{name:'Remove Software Development filter',exact:true})).toBeVisible();await search(page).fill('software');await expect(page.getByRole('option')).toHaveCount(0);await expect(page.getByText(/No matching interests/)).toBeVisible();await search(page).press('Escape');
  await page.getByRole('button',{name:'Remove Software Development filter',exact:true}).click();await search(page).fill('nonexistent-interest-783');await expect(page.getByText(/No matching interests/)).toBeVisible();await search(page).press('Escape');await expect(search(page)).toHaveAttribute('aria-expanded','false');
  await page.getByRole('button',{name:'Clear',exact:true}).click();await expect(page.locator('.discovery-selection')).toHaveCount(0);
  await page.locator('.discovery-browse > summary').click();await expect(page.locator('.discovery-group')).toHaveCount(8);
  const group=page.locator('.discovery-group').filter({has:page.locator('summary').filter({hasText:'Technology & Computing'})});await group.locator('summary').click();await group.getByRole('button',{name:'Computer Science',exact:true}).click();await group.locator('summary').click();await page.locator('.discovery-browse > summary').click();await expect(page.getByRole('button',{name:'Remove Computer Science filter',exact:true})).toBeVisible();
  const availability=page.locator('.discovery-availability > summary');await availability.click();await page.getByRole('button',{name:'Tuesday, time slot 1',exact:true}).click();await page.getByLabel('From',{exact:true}).fill('18:00');await page.getByLabel('To',{exact:true}).fill('19:30');await page.getByRole('button',{name:'+ Add another time slot',exact:true}).click();await page.getByRole('button',{name:'Saturday, time slot 2',exact:true}).click();await availability.click();await expect(availability).toContainText('2 active');await availability.click();await expect(page.getByLabel('From',{exact:true}).first()).toHaveValue('18:00');await expect(page.getByRole('button',{name:'Tuesday, time slot 1',exact:true})).toHaveAttribute('aria-pressed','true');await page.getByRole('button',{name:'Remove time slot 2',exact:true}).click();await page.getByRole('button',{name:'Reset all',exact:true}).click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);checks.push(`${device}: software/artificial/no matches; immediate unclipped dropdown; keyboard selection; chips/remove/clear; official categories and availability retention; no overflow or runtime errors`);
 });
}
test('real records: categories, keywords, availability, reset and campus switch',async({page})=>{
 await campus(page);const baseline:SearchResult=await(await page.request.get('/api/clubs?university=1')).json();expect(baseline.demo).toBe(false);expect(baseline.clubs.length).toBeGreaterThan(0);counts.baseline=baseline.total;
 const club=baseline.clubs.find(c=>c.categories.some(t=>t.tag_origin==='official')&&c.meetings.length)!;expect(club).toBeTruthy();const tag=club.categories.find(t=>t.tag_origin==='official')!;
 const filtered=await result(page,()=>choose(page,tag.category_name,tag.category_name));expect(filtered.data.clubs.some(c=>c.club_id===club.club_id)).toBe(true);expect(filtered.data.clubs.every(c=>c.categories.some(t=>t.category_id===tag.category_id))).toBe(true);counts.category=filtered.data.total;
 const keyword=await result(page,()=>page.getByLabel('Search for a specific club').fill(club.name));expect(keyword.data.clubs.some(c=>c.club_id===club.club_id)).toBe(true);counts.keyword=keyword.data.total;
 await result(page,()=>page.getByRole('button',{name:'Reset all',exact:true}).click());
 const meeting=club.meetings[0];await page.locator('.discovery-availability > summary').click();const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
 const schedule=await result(page,()=>page.getByRole('button',{name:`${days[meeting.day_of_week]}, time slot 1`,exact:true}).click());expect(schedule.data.clubs.some(c=>c.club_id===club.club_id)).toBe(true);
 if(meeting.end_time){await page.getByLabel('From',{exact:true}).fill(meeting.start_time.slice(0,5));const bounded=await result(page,()=>page.getByLabel('To',{exact:true}).fill(meeting.end_time!.slice(0,5)));expect(bounded.data.clubs.some(c=>c.club_id===club.club_id)).toBe(true);counts.scheduled=bounded.data.total;}
 await page.getByRole('button',{name:'Reset all',exact:true}).click();if(baseline.total<=12)await expect(page.getByRole('navigation',{name:'Results pages'})).toHaveCount(0);
 const second=await(await page.request.get('/api/clubs?university=1&page=2')).json();expect(second.demo).toBe(false);expect(second.clubs).toHaveLength(0);
 await page.getByRole('combobox',{name:'Your university'}).fill('ucla');await result(page,()=>page.getByRole('option',{name:/Los Angeles/}).click());await expect(page.getByLabel('Search for a specific club')).toHaveValue('');await expect(page.getByLabel('Selected preferences')).toHaveCount(0);
 checks.push('live Supabase category membership and known club; keyword match; actual meeting day/time containment; reset and UCLA switch; no pagination for small catalog and empty page 2');
});
test('low viewport: flip, internal sidebar scroll and visibility',async({page})=>{
 await page.setViewportSize({width:1440,height:650});await campus(page);
 await search(page).evaluate(el=>{const r=el.getBoundingClientRect();window.scrollBy(0,r.bottom-innerHeight+80);});await search(page).fill('software');await expect(page.getByRole('option').filter({hasText:'Software Development'})).toBeVisible();
 let field=await search(page).boundingBox(),popup=await page.locator('.discovery-popover').boundingBox();expect(popup!.y).toBeGreaterThanOrEqual(0);expect(popup!.y+popup!.height).toBeLessThanOrEqual(field!.y);await page.screenshot({path:`${folder}/flipped-desktop.png`,scale:'css'});
 await page.locator('.catalog-sidebar').evaluate(el=>el.scrollTop=30);await expect.poll(async()=>{field=await search(page).boundingBox();popup=await page.locator('.discovery-popover').boundingBox();return Math.abs(popup!.y+popup!.height-field!.y);}).toBeLessThan(8);await expect(page.getByRole('option').first()).toBeVisible();
 await search(page).press('Escape');await expect(search(page)).toHaveAttribute('aria-expanded','false');checks.push('650px viewport: dropdown flips above input; stays visible/aligned on sidebar scroll; Escape closes');
});
test('isolated pagination fixture on deployed UI; no database changes',async({page})=>{
 await campus(page);const baseline:SearchResult=await(await page.request.get('/api/clubs?university=1')).json();expect(baseline.clubs.length).toBeGreaterThan(0);
 await page.route('**/api/clubs?*',route=>{const p=Number(new URL(route.request().url()).searchParams.get('page'));return route.fulfill({json:{...baseline,total:13,page:p,clubs:[{...baseline.clubs[0],name:`Pagination fixture ${p}`} as Club]}});});
 await page.getByLabel('Search for a specific club').fill('pagination fixture');await expect(page.getByRole('heading',{name:'Pagination fixture 1'})).toBeVisible();await page.getByRole('button',{name:'Next',exact:true}).click();await expect(page.getByRole('heading',{name:'Pagination fixture 2'})).toBeVisible();await page.getByRole('button',{name:'Previous',exact:true}).click();await expect(page.getByRole('heading',{name:'Pagination fixture 1'})).toBeVisible();checks.push('isolated response fixture: deployed Next/Previous controls navigate pages 1 and 2; no fixture inserted into Supabase');
});
