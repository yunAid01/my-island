import {chromium} from 'playwright'
import {fileURLToPath,pathToFileURL} from 'node:url'
import path from 'node:path'
const base=fileURLToPath(new URL('../.local-only/community-art/',import.meta.url))
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:process.argv.includes('--coastal-polish')?{width:1200,height:750}:{width:1600,height:900}})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(path.join(base,'index.html')).href)
 await page.locator('canvas').waitFor({state:'visible'})
 async function shot(name){await page.waitForTimeout(150);await page.locator('#stage').screenshot({path:path.join(base,name+'.png')})}
 if(process.argv.includes('--coastal-polish')){
  for(const id of ['cafe','fishing']){
   await page.evaluate(id=>window.communityInspect(id,'hero',false),id);await shot(id+'-polished-hero')
   await page.evaluate(id=>window.communityInspect(id,'hero',true),id);await shot(id+'-polished-cutaway')
   await page.evaluate(id=>window.communityInspect(id,'right',false),id);await shot(id+'-polished-side')
  }
  if(errors.length)throw new Error(errors.join('\n'))
  console.log('PASS two coastal models hero, cutaway and side')
 }else if(process.argv.includes('--landmarks')){
  await page.locator('#nextPage').click();await page.locator('#nextPage').click();await shot('landmarks-overview')
  if(await page.locator('[data-id]:visible').count()!==3)throw new Error('landmark page count')
  if(errors.length)throw new Error(errors.join('\n'))
  console.log('PASS three grand landmark options')
 }else if(process.argv.includes('--new-only')){
  await page.locator('#nextPage').click();await shot('extension-overview')
  await page.evaluate(()=>window.communityInspect(undefined,'hero',true,1));await shot('extension-cutaway')
  if(await page.locator('[data-id]:visible').count()!==10)throw new Error('second page count')
  if(errors.length)throw new Error(errors.join('\n'))
  console.log('PASS 20 catalog total; second page captured and 10 selectable')
 }else{
 await shot('overview')
 await page.evaluate(()=>window.communityInspect(undefined,'hero',true));await shot('overview-cutaway')
 for(const id of await page.locator('[data-id]').evaluateAll(nodes=>nodes.map(n=>n.dataset.id))){
  await page.evaluate(id=>window.communityInspect(id,'hero',false),id);await shot(id+'-exterior')
  await page.evaluate(id=>window.communityInspect(id,'hero',true),id);await shot(id+'-cutaway')
 }
 for(const view of ['front','back','left','right','top','bottom']){
  await page.evaluate(view=>window.communityInspect(undefined,view,false),view);await shot('gallery-'+view)
 }
 if(errors.length)throw new Error(errors.join('\n'))
 console.log('PASS gallery render and six gallery directions')
 }
}finally{await browser.close()}