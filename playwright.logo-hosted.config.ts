import {defineConfig,devices} from '@playwright/test';import {loadEnvConfig} from '@next/env';import {readFileSync} from 'node:fs';
loadEnvConfig(process.cwd());
const origin='https://huddle-phase1-git-feature-logo-deletion-ux-aujawanes-projects.vercel.app';
if(process.env.HUDDLE_RUN_LOGO_PREVIEW_TESTS!=='true'||process.env.HUDDLE_LOGO_PREVIEW_ORIGIN!==origin||!process.env.HUDDLE_PREVIEW_ACCESS_COOKIE)throw new Error('Use the approved alias-only hosted-logo runner.');
const deployment=JSON.parse(readFileSync('docs/logo-preview-deployment.json','utf8'));
if(deployment.previewOrigin!==origin||deployment.state!=='READY'||!deployment.sourceSha.startsWith('be1b64e')||!deployment.stableAliasAssigned)throw new Error('The exact configured be1b64e Preview must be verified READY.');
export default defineConfig({testDir:'./tests/logo-hosted',workers:1,fullyParallel:false,retries:0,timeout:240000,expect:{timeout:25000},outputDir:'test-results/logo-hosted',reporter:'line',use:{...devices['Desktop Chrome'],viewport:{width:1440,height:1000},baseURL:origin,trace:'off',video:'off',screenshot:'off'},maxFailures:1});
