import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
test('public discovery uses actual Huddle reads and filters without writes',async({page,request})=>{
  const categories=await(await request.get('/api/categories')).json();expect(categories).toHaveLength(70);expect(categories.every((t:{tag_origin:string})=>t.tag_origin==='official')).toBe(true);
  const evidence:{backend:string;mode:string;checks:string[];counts:Record<string,number>}={backend:'yftlnxqiqthfzeawxvzb',mode:'anonymous public reads only; no interception or test-data writes',checks:[],counts:{}};
  await page.goto('/find-clubs');await page.getByRole('combobox',{name:'Your university'}).fill('sdsu');await page.getByRole('option',{name:/San Diego State/}).click();
  await expect(page.getByText(/\d+ communit(y|ies) found/)).toBeVisible();
  if(await page.getByRole('button',{name:/^Filters/}).isVisible())await page.getByRole('button',{name:/^Filters/}).click();
  const requests:string[]=[];page.on('request',r=>{if(r.url().includes('/api/clubs?'))requests.push(r.url());});
  const search=page.getByRole('combobox',{name:'Search interests',exact:true});await search.fill('software');await expect(page.getByRole('option').filter({hasText:'Software Development'})).toBeVisible();await page.waitForTimeout(400);expect(requests).toHaveLength(0);
  for(const name of ['Software Development','Artificial Intelligence']){
    await search.fill(name);const responsePromise=page.waitForResponse(r=>r.url().includes('/api/clubs?')&&r.status()===200);await page.getByRole('option').filter({hasText:name}).click();const response=await responsePromise;const body=await response.json();expect(body.demo).toBe(false);
    const params=new URL(response.url()).searchParams;const selected=params.get('categories')!.split(',').map(Number);expect(selected).toContain(categories.find((t:{category_name:string})=>t.category_name===name).category_id);
    expect(body.clubs.every((c:{categories:{category_id:number}[]})=>c.categories.some(t=>selected.includes(t.category_id)))).toBe(true);
    await expect(page.getByText(`${body.total} ${body.total===1?'community':'communities'} found`,{exact:true})).toBeVisible();evidence.counts[name]=body.total;
  }
  await page.getByRole('button',{name:'Clear',exact:true}).click();await expect(page.getByLabel('Selected preferences')).toHaveCount(0);
  evidence.checks.push('70 official tags from hosted public catalog; legacy/custom excluded','software suggestions visible directly under input; typing causes no club query','selected official IDs sent to live search_clubs; OR result membership and rendered count checked','multiple selections and clear verified');
  // Choose a tag attached to an existing public club, proving nonempty filtering too.
  const baseline=await(await request.get('/api/clubs?university=1')).json();
  const club=baseline.clubs.find((c:{categories:{tag_origin:string}[]})=>c.categories.some(t=>t.tag_origin==='official'));
  if(club){const tag=club.categories.find((t:{tag_origin:string})=>t.tag_origin==='official');await search.fill(tag.category_name);const next=page.waitForResponse(r=>r.url().includes('/api/clubs?')&&new URL(r.url()).searchParams.get('categories')===String(tag.category_id));await page.getByRole('option').filter({hasText:tag.category_name}).click();const body=await(await next).json();expect(body.clubs.some((c:{club_id:number})=>c.club_id===club.club_id)).toBe(true);evidence.checks.push('existing public club retained by its official tag; nonempty hosted filtering verified');evidence.counts.existingTag=body.total;}
  else throw new Error('No active public club with official tag available for nonempty verification');
  await writeFile('docs/discovery-public-read-evidence.json',JSON.stringify({...evidence,checkedAt:new Date().toISOString()},null,2)+'\n');
});
