import {test,expect,type BrowserContext} from '@playwright/test';import {fixtureSession} from '../fixtures/workspace-data';
const origin='http://127.0.0.1:3500',control='http://127.0.0.1:3501';
async function session(context:BrowserContext){await context.addCookies([{name:'sb-127-auth-token',value:'base64-'+Buffer.from(JSON.stringify(fixtureSession('one'))).toString('base64url'),domain:'127.0.0.1',path:'/',httpOnly:true,sameSite:'Lax'}]);}
test.beforeEach(async({request})=>{await request.get(control+'/reset');});
test('anonymous access and cross-origin POST cannot create data',async({page,request})=>{
 await page.goto('/manager/demo-setup');await expect(page).toHaveURL(/\/manager\/login$/);
 const result=await request.post('/manager/demo-setup/import',{headers:{Origin:origin},data:{number:1,confirmation:'CREATE 24 FICTIONAL CLUBS'}});expect(result.status()).toBe(401);
 const csrf=await request.post('/manager/demo-setup/import',{headers:{Origin:'https://attacker.example'},data:{number:1}});expect(csrf.status()).toBe(403);expect((await(await request.get(control+'/metrics')).json()).saves).toBe(0);
});
test('full UI import, download receipts and retry preserve all 24 without duplicates',async({page,context,request})=>{
 await session(context);await page.goto('/manager/demo-setup');await expect(page.getByRole('heading',{name:'CS 514 demo setup'})).toBeVisible();await expect(page.getByRole('button',{name:'Create demo clubs',exact:true})).toBeDisabled();await page.screenshot({path:'docs/screenshots/demo-setup-desktop-fixture.png',fullPage:false});
 await page.getByLabel('Type CREATE 24 FICTIONAL CLUBS to confirm').fill('CREATE 24 FICTIONAL CLUBS');await page.getByRole('button',{name:'Create demo clubs',exact:true}).click();await expect(page.getByText('All 24 clubs are saved and verified.',{exact:false})).toBeVisible({timeout:60000});
 expect(await(await request.get(control+'/metrics')).json()).toEqual({saves:24,uploads:6,clubs:24});
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Download receipts'}).click();expect((await download).suggestedFilename()).toBe('huddle-demo-receipts.json');
 await page.reload();await page.getByLabel('Type CREATE 24 FICTIONAL CLUBS to confirm').fill('CREATE 24 FICTIONAL CLUBS');await page.getByRole('button',{name:'Create demo clubs',exact:true}).click();await expect(page.getByText('All 24 clubs are saved and verified.',{exact:false})).toBeVisible({timeout:60000});expect(await(await request.get(control+'/metrics')).json()).toEqual({saves:24,uploads:6,clubs:24});
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'docs/screenshots/demo-setup-mobile-fixture.png',fullPage:false});
});
for(const mode of ['deny','outsider','changed','logo-fail'])test(`stop safely on ${mode} without processing the next club`,async({page,context,request})=>{
 await request.get(control+'/reset?mode='+mode);await session(context);await page.goto('/manager/demo-setup');await page.getByLabel('Type CREATE 24 FICTIONAL CLUBS to confirm').fill('CREATE 24 FICTIONAL CLUBS');await page.getByRole('button',{name:'Create demo clubs',exact:true}).click();await expect(page.locator('.catalog-error[role=alert]')).toBeVisible();const metrics=await(await request.get(control+'/metrics')).json();expect(metrics.saves).toBeLessThanOrEqual(1);expect(metrics.clubs).toBeLessThanOrEqual(1);
});

test('logo failure retry finishes without duplicating the committed club',async({page,context,request})=>{
 await request.get(control+'/reset?mode=logo-fail');await session(context);await page.goto('/manager/demo-setup');await page.getByLabel('Type CREATE 24 FICTIONAL CLUBS to confirm').fill('CREATE 24 FICTIONAL CLUBS');await page.getByRole('button',{name:'Create demo clubs',exact:true}).click();await expect(page.locator('.catalog-error[role=alert]')).toContainText('logo upload failed');expect(await(await request.get(control+'/metrics')).json()).toEqual({saves:1,uploads:0,clubs:1});await request.get(control+'/mode?mode=normal');await page.reload();await page.getByLabel('Type CREATE 24 FICTIONAL CLUBS to confirm').fill('CREATE 24 FICTIONAL CLUBS');await page.getByRole('button',{name:'Create demo clubs',exact:true}).click();await expect(page.getByText('All 24 clubs are saved and verified.',{exact:false})).toBeVisible({timeout:60000});expect(await(await request.get(control+'/metrics')).json()).toEqual({saves:24,uploads:6,clubs:24});
});
