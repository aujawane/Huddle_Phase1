import {defineConfig,devices} from '@playwright/test';
import {loadEnvConfig} from '@next/env';
loadEnvConfig(process.cwd());
const origin='https://huddle-phase1.vercel.app';
if(process.env.HUDDLE_PRODUCTION_ORIGIN!==origin||process.env.HUDDLE_RUN_HOSTED_TESTS!=='true')throw new Error('Explicit disposable Production test authorization and pinned origin are required.');
export default defineConfig({testDir:'./tests',testMatch:['hosted/huddle.spec.ts','preview-public/discovery.spec.ts'],workers:1,fullyParallel:false,retries:0,timeout:180000,expect:{timeout:20000},outputDir:'test-results/production',reporter:'line',use:{...devices['Desktop Chrome'],baseURL:origin,actionTimeout:20000,navigationTimeout:30000,trace:'off',video:'off',screenshot:'off'},maxFailures:1});
