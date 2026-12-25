import {pinMenu} from './pinned-menu.mjs'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {chromium} from 'playwright'

// A repeatable, offline single-player visual sample. No real profile,
// production password or network connection participates in this check.
const label=process.argv[2]??'candidate',baseline=process.argv[3]
assert.match(label,/^[a-zA-Z0-9_-]+$/)
if(baseline){assert.match(baseline,/^[a-zA-Z0-9_-]+$/);assert.notEqual(baseline,label)}
const root=join('.local-only','visual-review'),out=join(root,label)
await mkdir(out,{recursive:true})
const html=await readFile('dist/index.html','utf8'),bundle=await readFile('private/game.txt','utf8')
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choice=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choice?'application/json':'text/plain')
  res.end(choice?JSON.stringify({group:'owners'}):bundle)
 }else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}
 else{res.statusCode=404;res.end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 const entries=[]
 for(const [width,height] of [[1280,720],[390,844]])for(const [time,epoch] of [['day','2026-12-24T03:00:00Z'],['night','2026-12-24T13:00:00Z']]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1}),errors=[]
  try{
   await page.route('**/*',route=>route.request().url().startsWith(url+'/')?route.continue():route.abort())
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
   await page.clock.setFixedTime(new Date(epoch))
   await page.addInitScript(()=>{
    let seed=0x1234abcd,now=0,id=0
    let callbacks=new Map()
    localStorage.setItem('kkuik.graphics-quality.v1','standard')
    Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    Object.defineProperty(performance,'now',{value:()=>now})
    window.requestAnimationFrame=fn=>{callbacks.set(++id,fn);return id}
    window.cancelAnimationFrame=key=>callbacks.delete(key)
    Object.defineProperty(window,'reviewStep',{value:(count=1)=>{
     for(let i=0;i<count;i++){
      now+=1000/60
      const due=callbacks;callbacks=new Map()
      for(const fn of due.values())fn(now)
     }
     return callbacks.size
    }})
   })
   await page.goto(url)
   await page.locator('#pass').fill('visual-review-local')
   await page.locator('#login button[type=submit]').click()
   await page.locator('#mode').selectOption('-1')
   await page.locator('#login button[type=submit]').click()
   await page.waitForSelector('#game:visible',{timeout:120000})
   const step=count=>page.evaluate(count=>window.reviewStep(count),count)
   const shot=async name=>{
    const file=name+'-'+time+'-'+width+'.png'
    await page.screenshot({path:join(out,file),animations:'disabled'})
    entries.push({file,time,width,height})
   }
   await step(30)
   await shot('plaza')
   await page.locator('#openAtlas').click()
   await step(30)
   await shot('atlas')
   await page.locator('#back').click()
   await step(15)
   assert.deepEqual(errors,[])
  }finally{await page.close()}
 }
 const manifest={browser:browser.version(),platform:process.platform,entries}
 await writeFile(join(out,'manifest.json'),JSON.stringify(manifest,null,2))
 console.log('Captured',entries.length,'visual review screenshots in',out)
 if(baseline){
  const prior=JSON.parse(await readFile(join(root,baseline,'manifest.json'),'utf8'))
  if(prior.browser)assert.equal(prior.browser,manifest.browser,'Use the same browser version for pixel comparison')
  if(prior.platform)assert.equal(prior.platform,manifest.platform,'Use the same operating system for pixel comparison')
  assert.deepEqual(prior.entries,entries,'Capture matching scenes and sizes first')
  const compare=await browser.newPage(),report=[]
  try{
   for(const {file} of entries){
    const before=(await readFile(join(root,baseline,file))).toString('base64')
    const after=(await readFile(join(out,file))).toString('base64')
    const result=await compare.evaluate(async ({before,after})=>{
     async function decode(encoded){
      const image=new Image()
      image.src='data:image/png;base64,'+encoded
      await image.decode()
      const canvas=document.createElement('canvas')
      canvas.width=image.width;canvas.height=image.height
      const ctx=canvas.getContext('2d',{willReadFrequently:true})
      ctx.drawImage(image,0,0)
      return {canvas,ctx,pixels:ctx.getImageData(0,0,canvas.width,canvas.height)}
     }
     const a=await decode(before),b=await decode(after)
     if(a.canvas.width!==b.canvas.width||a.canvas.height!==b.canvas.height)throw Error('Different image sizes')
     const {data}=a.pixels,other=b.pixels.data
     let changed=0,sum=0
     for(let i=0;i<data.length;i+=4){
      const delta=Math.max(Math.abs(data[i]-other[i]),Math.abs(data[i+1]-other[i+1]),Math.abs(data[i+2]-other[i+2]))
      sum+=delta
      if(delta>12){changed++;data[i]=255;data[i+1]=44;data[i+2]=120}
      else{data[i]=Math.round(other[i]*.45);data[i+1]=Math.round(other[i+1]*.45);data[i+2]=Math.round(other[i+2]*.45)}
     }
     a.ctx.putImageData(a.pixels,0,0)
     const count=data.length/4
     return {changedPercent:100*changed/count,meanMaxChannelDelta:sum/count,diff:a.canvas.toDataURL('image/png').split(',')[1]}
    },{before,after})
    const {diff,...metrics}=result
    await writeFile(join(out,'diff-'+file),Buffer.from(diff,'base64'))
    report.push({file,...metrics,review:metrics.changedPercent>.5})
   }
  }finally{await compare.close()}
  await writeFile(join(out,'comparison.json'),JSON.stringify(report,null,2))
  for(const row of report)console.log(row.file,row.changedPercent.toFixed(3)+'% changed',row.review?'REVIEW':'stable')
  if(report.some(row=>row.review))console.log('Visual differences require deliberate human review; do not blindly update baseline.')
 }
}finally{await browser?.close();server.close()}
