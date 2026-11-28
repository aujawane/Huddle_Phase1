import {defineConfig,devices} from '@playwright/test';
import {loadEnvConfig} from '@next/env';
loadEnvConfig(process.cwd());
export default defineConfig({testDir:'./tests/public',workers:1,retries:0,timeout:60000,expect:{timeout:20000},use:{...devices['Desktop Chrome'],baseURL:'http://127.0.0.1:3400',trace:'off',video:'off'},webServer:{command:'npm run build && npm run start -- --hostname 127.0.0.1 --port 3400',url:'http://127.0.0.1:3400',reuseExistingServer:false,timeout:120000,env:{HUDDLE_DEMO_MODE:'false',HUDDLE_ENABLE_REMOTE_WRITES:'false',HUDDLE_SITE_URL:'http://127.0.0.1:3400'}}});
