import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'

// The screens people really hold: phones both ways (with and without the browser bars), tablets, laptops, wide monitors.
export const screens=[
 [360,640,1],[390,664,1],[390,844,1],[430,932,1],[844,390,1],[667,331,1],[768,1024,1],[1024,768,1],[1180,820,1],[600,960,1],
 [1024,600,0],[1366,768,0],[1920,1080,0],[2560,1080,0],[3440,1440,0],[700,900,0]
]
// Notes the lens of every draw to the screen, so a stretched picture or a cut-off figure can be measured.
const hook=`{const draw=renderer.render.bind(renderer);window.seen=[];addEventListener('resize',()=>{requestAnimationFrame(()=>requestAnimationFrame(()=>{window.sized=performance.now()}))});
renderer.render=(s,c)=>{const target=renderer.getRenderTarget(),box=target?{x:target.width,y:target.height}:renderer.getDrawingBufferSize(new T.Vector2());window.seen.push({s,c,screen:!target,ratio:box.x/box.y,at:performance.now()});if(window.seen.length>40)window.seen.splice(0,20);return draw(s,c)}}
window.review={home(level){room.enter(players[active].root,0,level)},shop(key){enterShop(key)},go(zone,x,z){tour.resume({zone,seed:0,x,z,yaw:0,route:2})},hold:t=>hold(t),stand(x,z){players[active].root.position.set(x,0,z)},
figure(){const root=players[active].root;let own=root;while(own.parent)own=own.parent
 const last=window.seen.filter(v=>v.at>=(window.sized??0)).reverse(),hit=last.find(v=>v.s===own&&v.c.isPerspectiveCamera)??last.find(v=>v.s===own)
 const big=last.filter(v=>v.c.isPerspectiveCamera||v.c.isOrthographicCamera).slice(0,8).map(v=>{const e=v.c.projectionMatrix.elements;return +((e[5]/e[0])/v.ratio).toFixed(3)})
 if(!hit)return {stretch:big}
 const c=hit.c;let l=9,r=-9,t=-9,b=9
 for(const y of [0,1.75])for(const [dx,dz] of [[-.42,0],[.42,0],[0,-.42],[0,.42]]){const v=new T.Vector3(root.position.x+dx,root.position.y+y,root.position.z+dz).project(c);l=Math.min(l,v.x);r=Math.max(r,v.x);b=Math.min(b,v.y);t=Math.max(t,v.y)}
 const W=innerWidth,H=innerHeight
 return {stretch:big,x:(l+1)/2*W,y:(1-t)/2*H,w:(r-l)/2*W,h:(t-b)/2*H}}};
islandHud();`

export async function openGame({touch=false,width=1280,height=720}={}){
 const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
 if(!src.includes('islandHud();'))throw Error('hook place moved')
 const {outputFiles}=await build({stdin:{contents:src.replace('islandHud();milesPurse',()=>hook+'milesPurse'),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
 const server=createServer((req,res)=>{
  if(req.url==='/api/game'){
   const choose=req.headers['x-island-role']==='choose'
   res.setHeader('Content-Type',choose?'application/json':'text/plain')
   res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)
  }else{res.setHeader('Content-Type','text/html');res.end(html)}
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const base='http://127.0.0.1:'+server.address().port
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base)
 const enter=async()=>{
  await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:5000})))
  await page.fill('#pass','qa-only');await page.click('#login button[type=submit]')
  await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000});await page.waitForTimeout(2500)
 }
 return {page,errors,enter,async close(){await browser.close();server.close()}}
}

/** What is cut off, covered or stretched right now. */
export const faults=page=>page.evaluate(()=>{
 const W=innerWidth,H=innerHeight,out=[]
 const top=[...document.querySelectorAll('dialog[open]')].at(-1),root=top??document.querySelector('#game:not([hidden])')??document.body
 const shown=el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&+s.opacity>.05}
 const scrolls=el=>{for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowX+s.overflowY)&&(p.scrollHeight>p.clientHeight+1||p.scrollWidth>p.clientWidth+1))return p}}
 const name=el=>'#'+(el.id||el.closest('[id]')?.id+' '+(el.textContent.trim().slice(0,12)||el.getAttribute('aria-label')))
 const list=[...root.querySelectorAll('button,header,#pad,input,select,#note,#linkState,#saveState,#milesPurse,#pocketMap,#encounter')].filter(shown).map(el=>({el,r:el.getBoundingClientRect(),n:name(el),s:scrolls(el)}))
 for(const {el,r,n,s} of list){
  if(!s&&(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1))out.push('cut '+n)
  if(el.tagName==='BUTTON'&&el.scrollWidth>el.clientWidth+3)out.push('text over '+n)
 }
 for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
  const a=list[i],b=list[j];if(a.el.contains(b.el)||b.el.contains(a.el)||a.s||b.s)continue
  const x=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),y=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top)
  if(x>3&&y>3)out.push('overlap '+a.n+' / '+b.n)
 }
 if(top){const r=top.getBoundingClientRect();if(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1)out.push('dialog cut #'+top.id);if(top.scrollWidth>top.clientWidth+2)out.push('dialog sideways #'+top.id)}
 const c=document.querySelector('#game canvas');if(c&&document.querySelector('#game:not([hidden])')){const r=c.getBoundingClientRect();if(Math.abs(r.width-W)>1||Math.abs(r.height-H)>1)out.push('canvas '+r.width+'x'+r.height);if(Math.abs(c.width/c.height/(r.width/r.height)-1)>.02)out.push('canvas stretched')}
 const f=globalThis.review?.figure();if(f){
  if(f.stretch.some(v=>Math.abs(v-1)>.02))out.push('stretch '+f.stretch)
  if(f.w&&!top){
   if(f.x<0||f.y<0||f.x+f.w>W||f.y+f.h>H)out.push('figure cut '+[f.x,f.y,f.w,f.h].map(Math.round))
   for(const {n,r} of list)if(Math.min(r.right,f.x+f.w)-Math.max(r.left,f.x)>4&&Math.min(r.bottom,f.y+f.h)-Math.max(r.top,f.y)>4)out.push('covers figure '+n)
   if(f.h/H<.07)out.push('figure small '+Math.round(f.h))
  }}
 return out
})
