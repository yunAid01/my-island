import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {existsSync} from 'node:fs'
import {build} from 'esbuild'
import {chromium} from 'playwright'
const output=resolve('.local-only/resident-living')
await mkdir(output,{recursive:true})
const bundle=await build({stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import {mountLivingClues,detectiveSummary,setLivingScope,residentGreeting} from './src/render/residents/dialogue/living-controls.ts'
import {contextAt,contextualMeeting} from './src/world/residents/dialogue/context-talk.ts'
import {cast} from './src/world/residents/dialogue/living-cast.ts'
const now=Date.parse('2026-12-29T01:00:00Z'),weather={at:now,code:61,temp:5,humidity:60,cloud:70,wind:3}
globalThis.islandClimate={now:()=>now,weather:()=>weather}
const context=contextAt(now,weather,'sea','fish')
localStorage.clear()
const root=document.querySelector('#story'),buttons=document.querySelector('#residents'),summary=document.querySelector('#summary'),nickname=document.querySelector('#nickname'),speech=document.querySelector('#speech')
const render=()=>summary.replaceChildren(...detectiveSummary('dkrc').map(s=>{const card=document.createElement('article');card.textContent=s.title+' · '+s.found+'/3'+(s.solved?' ✓ 해결':'');return card}))
const show=(id,actor)=>{
 setLivingScope(actor,'dkrc')
 nickname.textContent=cast[id][0]
 root.replaceChildren()
 speech.textContent=residentGreeting(id,'sea','fish','dkrc')
 mountLivingClues(root,actor,id,'dkrc')
 root.addEventListener('click',render,{once:true})
 render()
}
for(const [i,id] of ['jiwon','fish','yejin','kang','beomjin','taeyoung','seoyeon','hyerin','peace'].entries()){
 const b=document.createElement('button');b.textContent=cast[id][0];b.dataset.resident=id;b.onclick=()=>show(id,i%5);buttons.append(b)
}
document.querySelector('#overhear').onclick=()=>{document.querySelector('#meeting').replaceChildren(...contextualMeeting(['kang','beomjin'],context,0,'dkrc').map(line=>{const p=document.createElement('p');p.textContent=cast[line.id][0]+' · '+line.text;return p}))}
show('jiwon',0)
`},bundle:true,platform:'browser',format:'iife',write:false,logLevel:'silent'})
const html=`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>꾸익섬 주민 생활 프로토타입</title><style>
*{box-sizing:border-box}body{margin:0;color:#3c493e;background:linear-gradient(145deg,#e5f1dd,#f3e6c7);font:16px system-ui,sans-serif}main{max-width:960px;margin:auto;padding:32px 22px}header{background:#36664c;color:white;padding:24px;border-radius:22px;box-shadow:0 8px #2c513e}h1,h2,p{margin:0 0 12px}small{color:#d5efbc}section{padding:22px;background:#fff9e8;border:2px solid #dfd3a9;border-radius:20px;margin-top:22px}#residents,#story,#summary{display:flex;flex-wrap:wrap;gap:8px}button,article{padding:10px 15px;font:inherit;background:#eef1d4;border:1px solid #bbcd92;border-radius:13px;color:#445848}button{cursor:pointer}button:disabled{background:#fff4c7}#meeting p{background:#eef1d4;padding:10px;border-radius:10px}#speech{background:#f4efd6;padding:16px;border-radius:12px}#overhear{background:#ffebbd;font-weight:bold;font-size:20px}footer{margin-top:22px;color:#79694b}@media(max-width:500px){main{padding:15px}header,section{padding:16px}h1{font-size:25px}h2{font-size:20px}button,article{font-size:14px}section{margin-top:12px}}
</style><main><header><small>독립 로컬 검수 UI · #64</small><h1>꾸익섬, 사람들의 하루</h1><p>비 오는 아침 · 바닷가 · 다섯 명의 월드</p></header><section><h2>주민들과 인사하기</h2><div id="residents"></div><h3 id="nickname"></h3><p id="speech"></p><div id="story"></div></section><section><h2>가까이 가면 들리는 …</h2><button id="overhear">… 대화 살짝 엿듣기</button><div id="meeting"></div></section><section><h2>탐정 수첩</h2><div id="summary"></div></section><footer>실제 대화·수첩 코드의 브라우저 하네스. 게임 3D 장면, 서버 동기화와는 별도.</footer></main></html>`
const pagePath=resolve(output,'review.html')
await writeFile(pagePath,html)
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser=await chromium.launch({headless:true,executablePath:existsSync(chrome)?chrome:undefined,args:['--disable-gpu']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 await page.goto(pathToFileURL(pagePath).href)
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 await page.locator('#overhear').click()
 for(const id of ['jiwon','fish','yejin']){
  await page.locator('[data-resident="'+id+'"]').click()
  await page.getByRole('button',{name:'탐정 수첩 · 빈 액자의 물고기'}).click()
 }
 if(!(await page.locator('#summary').innerText()).includes('3/3 ✓ 해결'))throw new Error('case not solved')
 if(!(await page.locator('#meeting').innerText()).includes('안녕하세요'))throw new Error('introduction not rendered')
 await page.screenshot({path:resolve(output,'desktop.png'),fullPage:true})
 await page.setViewportSize({width:390,height:844})
 await page.screenshot({path:resolve(output,'mobile.png'),fullPage:true})
 console.log('Browser harness: first introductions and three actor clues confirmed; desktop/mobile captures saved.')
}finally{await browser.close()}
