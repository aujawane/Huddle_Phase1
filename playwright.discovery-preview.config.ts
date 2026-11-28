import {defineConfig,devices} from '@playwright/test';
const origin='https://huddle-phase1-git-feature-searchable-060cc4-aujawanes-projects.vercel.app';
if(process.env.HUDDLE_PREVIEW_ORIGIN!==origin || !process.env.HUDDLE_PREVIEW_ACCESS_COOKIE)throw new Error('Use the approved temporary alias-only access runner.');
export default defineConfig({testDir:'./tests/preview-public',workers:1,retries:0,timeout:90000,expect:{timeout:20000},outputDir:'test-results/discovery-preview',reporter:'line',use:{...devices['Desktop Chrome'],baseURL:origin,trace:'off',video:'off',screenshot:'off'}});
