import {build} from 'esbuild'
import {chromium} from 'playwright'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {mkdir} from 'node:fs/promises'
import {relative,dirname} from 'node:path'
const base=fileURLToPath(new URL('../../../',import.meta.url))
const out=fileURLToPath(new URL('../../../.local-only/voyage-art/',import.meta.url))
await mkdir(out,{recursive:true})
const oldFiles=new Set(['src/render/land/crossing.ts','src/render/atlas/route-banks.ts','src/render/atlas/route-effects.ts','src/render/voyage-vistas/scene.ts'])
async function bundle(before){
 return (await build({entryPoints:[fileURLToPath(new URL('entry.ts',import.meta.url))],bundle:true,format:'iife',write:false,platform:'browser',plugins:before?[{name:'baseline',setup(b){b.onLoad({filter:/\.ts$/},args=>{
  const path=relative(base,args.path).replaceAll('\\','/')
  if(oldFiles.has(path))return {contents:execFileSync('git',['show','4048814:'+path],{cwd:base,encoding:'utf8'}),loader:'ts',resolveDir:dirname(args.path)}
 })}}]:[]})).outputFiles[0].text
}
const before=await bundle(true),after=await bundle(false)
const browser=await chromium.launch({executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-networking']})
try{
 const page=await browser.newPage({viewport:{width:900,height:600},deviceScaleFactor:1})
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 for(const [label,js] of [['before',before],['after',after]]){
  for(const [name,t] of [['start',6.1],['mid',9.78],['end',13.9]]){
   await page.goto('about:blank');await page.setContent('<body data-t="'+t+'"></body>');await page.addScriptTag({content:js})
   await page.waitForSelector('body[data-ready="true"]',{timeout:30000});await page.screenshot({path:out+label+'-'+name+'.png'})
  }
 }
 await page.setViewportSize({width:390,height:844});await page.goto('about:blank')
 await page.setContent('<body data-t="9.78" data-back="yes"></body>');await page.addScriptTag({content:after})
 await page.waitForSelector('body[data-ready="true"]',{timeout:30000});await page.screenshot({path:out+'after-mobile-return.png'})
 await page.setViewportSize({width:900,height:600});await page.goto('about:blank');await page.setContent('<body data-view="fish"></body>');await page.addScriptTag({content:after})
 await page.waitForSelector('body[data-ready="true"]',{timeout:30000});await page.screenshot({path:out+'fish-six-views.png'})
 if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
 console.log('LOCAL_PREVIEW',out)
}finally{await browser.close()}