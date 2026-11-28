import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir:"./tests/ui",workers:1,fullyParallel:false,retries:0,timeout:45000,expect:{timeout:10000},
  outputDir:"test-results/ui",use:{baseURL:"http://127.0.0.1:3300",trace:"retain-on-failure"},
  projects:[{name:"desktop",use:{...devices["Desktop Chrome"],viewport:{width:1440,height:1000}}},{name:"tablet",use:{...devices["Desktop Chrome"],viewport:{width:820,height:1180}}},{name:"mobile",use:{...devices["iPhone 13"],defaultBrowserType:"chromium"}}],
  webServer:[
    {command:"node --import tsx tests/fixtures/ui-backend.ts",url:"http://127.0.0.1:3301/ready",reuseExistingServer:false,timeout:30000},
    {command:"npm run build && npm run start -- --hostname 127.0.0.1 --port 3300",url:"http://127.0.0.1:3300",reuseExistingServer:false,timeout:120000,env:{HUDDLE_DEMO_MODE:"false",HUDDLE_ENABLE_REMOTE_WRITES:"false",HUDDLE_SITE_URL:"http://127.0.0.1:3300",NEXT_PUBLIC_SUPABASE_URL:"http://127.0.0.1:3301",NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:"sb_publishable_local_ui_fixture"}},
  ],
});
