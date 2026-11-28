import {test,expect,type BrowserContext,type Page} from "@playwright/test";
import {mkdir} from "node:fs/promises";
import {fixtureSession,type Scenario} from "../fixtures/workspace-data";
const folder="docs/screenshots/workspace-navigation";
async function session(context:BrowserContext,scenario:Scenario,expired=false){
  const value="base64-"+Buffer.from(JSON.stringify(fixtureSession(scenario,expired))).toString("base64url");
  await context.addCookies([{name:"sb-127-auth-token",value,domain:"127.0.0.1",path:"/",httpOnly:true,sameSite:"Lax"}]);
}
async function noOverflow(page:Page){expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
test.beforeAll(async()=>{await mkdir(folder,{recursive:true});});
test("anonymous homepage and finder share sign-in navigation without Auth requests",async({page,request})=>{
  await request.get("http://127.0.0.1:3301/reset-metrics");
  for(const [path,name] of [["/","homepage"],["/find-clubs","finder"]]){
    await page.goto(path);await expect(page.getByRole("navigation",{name:"Main navigation"})).toBeVisible();
    await expect(page.getByRole("link",{name:"Manage a Club",exact:true})).toHaveAttribute("href","/manager/login");
    await expect(page.getByRole("link",{name:"Manage Club",exact:true})).toHaveCount(0);
    await noOverflow(page);await page.getByRole("navigation",{name:"Main navigation"}).screenshot({path:`${folder}/${name}-anonymous-${test.info().project.name}.png`,scale:"css"});
    await expect(page.getByRole("link",{name:"About",exact:true})).toBeVisible();
    if(test.info().project.name==="mobile"){
      const viewport=page.viewportSize()!;await page.setViewportSize({width:320,height:740});await noOverflow(page);
      for(const link of await page.getByRole("navigation",{name:"Main navigation"}).getByRole("link").all()){if(await link.isVisible()){const box=await link.boundingBox();expect(box!.x+box!.width).toBeLessThanOrEqual(320);}}
      await page.setViewportSize(viewport);
    }
  }
  expect((await(await request.get("http://127.0.0.1:3301/metrics")).json()).authReads).toBe(0);
  await page.getByRole("link",{name:"Manage a Club",exact:true}).click();await expect(page).toHaveURL(/\/manager\/login$/);
  await expect(page.getByRole("button",{name:"Continue with Google",exact:true})).toBeVisible();
});
test("verified session labels are server rendered on homepage, finder and About without hydration errors",async({page,context})=>{
  await session(context,"one");const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
  for(const [path,name] of [["/","homepage"],["/find-clubs","finder"],["/about","about"]]){
    const response=await page.goto(path);const html=await response!.text();
    expect(html).toMatch(/>Manage Club<\/a>/);expect(html).not.toMatch(/>Manage a Club<\/a>/);
    await expect(page.getByRole("link",{name:"Manage Club",exact:true})).toHaveAttribute("href","/manager");
    await noOverflow(page);
    if(name!=="about") await page.getByRole("navigation",{name:"Main navigation"}).screenshot({path:`${folder}/${name}-signed-in-${test.info().project.name}.png`,scale:"css"});
  }
  expect(errors).toEqual([]);await page.getByRole("link",{name:"Manage Club",exact:true}).click();await expect(page).toHaveURL(/\/manager$/);
});
for(const scenario of ["one","multiple","empty"] as const){
  test(`workspace ${scenario} layout and existing actions`,async({page,context})=>{
    await session(context,scenario);await page.goto("/manager");
    const heading=page.getByRole("heading",{name:"Club workspace",exact:true});await expect(heading).toBeVisible();
    expect(await heading.evaluate(e=>parseFloat(getComputedStyle(e).fontSize))).toBeLessThanOrEqual(42);
    await expect(page.getByText(`${scenario}@organizers.example`,{exact:true})).toBeVisible();
    await expect(page.getByRole("navigation").getByRole("button",{name:"Sign out",exact:true})).toBeVisible();
    await expect(page.locator(".workspace-card")).toHaveCount(scenario==="one"?1:scenario==="multiple"?4:0);
    await noOverflow(page);await page.evaluate(async()=>{await document.fonts.ready;window.scrollTo({top:0,behavior:"instant"});});
    await page.screenshot({path:`${folder}/workspace-${scenario}-${test.info().project.name}.png`,fullPage:true,scale:"css",animations:"disabled"});
    if(scenario==="multiple"){
      await expect(page.getByText("pending",{exact:true})).toBeVisible();await expect(page.getByText("inactive",{exact:true})).toBeVisible();
      const boxes=await page.locator(".workspace-card").evaluateAll(nodes=>nodes.map(n=>({x:n.getBoundingClientRect().x,w:n.getBoundingClientRect().width})));
      expect(boxes.every(b=>b.w<=450)).toBe(true);
      expect(new Set(boxes.map(b=>b.x)).size).toBe(test.info().project.name==="desktop"?3:test.info().project.name==="tablet"?2:1);
    }
    if(scenario==="empty")await expect(page.getByRole("heading",{name:"Your first community starts here."})).toBeVisible();
    if(scenario==="one"){
      await page.getByRole("link",{name:/Edit club/}).click();await expect(page).toHaveURL(/\/manager\/clubs\/501$/);await expect(page.getByLabel("Club name",{exact:true})).toHaveValue("Demo Robotics Collective");
      await page.goto("/manager");await page.getByRole("link",{name:"+ Create a club",exact:true}).click();await expect(page).toHaveURL(/\/manager\/new$/);
      await page.goto("/manager");await page.getByRole("button",{name:"Sign out",exact:true}).click();await expect(page).toHaveURL(/\/manager\/login$/);
      await page.goto("/");await expect(page.getByRole("link",{name:"Manage a Club",exact:true})).toBeVisible();await expect(page.getByRole("link",{name:"Manage Club",exact:true})).toHaveCount(0);
    }
  });
}
test("public-page refresh persists an expired session before rendering navigation",async({page,context,request})=>{
  await request.get("http://127.0.0.1:3301/reset-metrics");await session(context,"one",true);
  await page.goto("/");await expect(page.getByRole("link",{name:"Manage Club",exact:true})).toBeVisible();await page.reload();await page.goto("/find-clubs");
  await expect(page.getByRole("link",{name:"Manage Club",exact:true})).toBeVisible();expect((await(await request.get("http://127.0.0.1:3301/metrics")).json()).refreshes).toBe(1);
});
test("a forged session cookie never produces authenticated navigation",async({page,context})=>{
  const fake={...fixtureSession("one"),access_token:"untrusted.fixture.token",refresh_token:"invalid"};
  await context.addCookies([{name:"sb-127-auth-token",value:"base64-"+Buffer.from(JSON.stringify(fake)).toString("base64url"),domain:"127.0.0.1",path:"/"}]);
  await page.goto("/");await expect(page.getByRole("link",{name:"Manage a Club",exact:true})).toBeVisible();await expect(page.getByRole("link",{name:"Manage Club",exact:true})).toHaveCount(0);
});
