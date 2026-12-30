import {build} from 'esbuild'
import {chromium} from 'playwright'
import {fileURLToPath} from 'node:url'
import {mkdir} from 'node:fs/promises'
const out=fileURLToPath(new URL('../../../.local-only/custom-links-gallery/',import.meta.url))
await mkdir(out,{recursive:true})
const bundle=(await build({entryPoints:[fileURLToPath(new URL('entry.ts',import.meta.url))],bundle:true,format:'iife',write:false,platform:'browser'})).outputFiles[0].text
const browser=await chromium.launch({executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-networking']})
try{
 const page=await browser.newPage({viewport:{width:1200,height:850},deviceScaleFactor:1})
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('about:blank');await page.setContent('<!doctype html><html lang="ko"><body></body></html>')
 await page.addScriptTag({content:bundle});await page.waitForSelector('body[data-ready="true"]',{state:'attached',timeout:30000})
 await page.screenshot({path:out+'custom-links-gallery.png'})
 if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
 console.log('LOCAL_GALLERY',out)
}finally{await browser.close()}