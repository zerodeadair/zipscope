import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'./test',outputDir:'artifacts/browser-results',fullyParallel:false,workers:1,timeout:90_000,
  reporter:[['list'],['json',{outputFile:process.env.PLAYWRIGHT_REPORT||'artifacts/browser-report.json'}]],
  use:{baseURL:process.env.ZIP_BASE_URL||'http://127.0.0.1:5174',viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block',screenshot:'only-on-failure'},
  projects:[{name:'chromium',use:{browserName:'chromium'}},{name:'webkit',use:{browserName:'webkit'}},{name:'firefox',use:{browserName:'firefox'}}],
  webServer:process.env.ZIP_BASE_URL?undefined:{command:'npm run dev -- --host 127.0.0.1 --port 5174',url:'http://127.0.0.1:5174',reuseExistingServer:!process.env.CI,timeout:60_000},
});
