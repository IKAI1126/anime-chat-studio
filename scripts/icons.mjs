import {chromium} from 'playwright-core';
import {ensureBrowser} from '@remotion/renderer';
import fs from 'node:fs';
const status = await ensureBrowser();
const browser = await chromium.launch({executablePath:status.path});
try {
 const page = await browser.newPage({viewport:{width:256,height:256}});
 await page.setContent('<style>body{margin:0}</style>'+fs.readFileSync('editor/logo.svg','utf8'));
 await page.screenshot({path:'editor/icon.png',omitBackground:true});
}finally{await browser.close()}
