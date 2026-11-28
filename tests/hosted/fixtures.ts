import { test as base, expect, type Browser, type BrowserContext } from "@playwright/test";
export const testOrigin=process.env.HUDDLE_PREVIEW_ORIGIN??"http://127.0.0.1:3200";
const preview="https://huddle-phase1-git-feature-searchable-060cc4-aujawanes-projects.vercel.app";
if(process.env.HUDDLE_PREVIEW_ORIGIN && testOrigin!==preview) throw new Error("Preview tests require the verified Huddle feature alias.");
export function previewRequestHeaders():Record<string,string>{
  if(!process.env.HUDDLE_PREVIEW_ORIGIN) return {};
  const secret=process.env.HUDDLE_PREVIEW_ACCESS_COOKIE;
  if(!secret) throw new Error("Protected Preview tests require separately approved temporary alias access.");
  return {cookie:secret};
}
export async function authorizePreviewContext(context:BrowserContext){
  if(!process.env.HUDDLE_PREVIEW_ORIGIN) return;
  const cookie=previewRequestHeaders().cookie;
  const separator=cookie.indexOf("=");
  if(separator<1) throw new Error("Invalid temporary Preview access session.");
  await context.addCookies([{name:cookie.slice(0,separator),value:cookie.slice(separator+1),url:testOrigin,httpOnly:true,secure:true,sameSite:"Lax"}]);
}
export async function newTestContext(browser:Browser){const context=await browser.newContext();await authorizePreviewContext(context);return context;}
export const test=base.extend({page:async({page},runFixture)=>{await authorizePreviewContext(page.context());await runFixture(page);}});
export {expect};
