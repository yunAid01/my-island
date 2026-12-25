import * as T from 'three'
import {buyPetClothes,buyPetTrail,petClothes,petShort,petTrails,rubies,usePetTrail} from '../world/pet-clothes.ts'
import {petNames,rackOf,shopLook,type PetId,type WornLook} from '../world/pet-looks.ts'
import {seasonOf,seasons} from '../world/season-clothes.ts'
import {crops,type Settlement} from '../world/settlement.ts'
import {contactShade} from './daylight.ts'
import {petModel} from './pet-model.ts'
import {studioLight,type petPictures} from './pet-pictures.ts'
import {petSparkles} from './pet-sparkle.ts'
import {previewStage} from './preview-stage.ts'
import {coin} from './tool-menu.ts'

const num=(n:number)=>n.toLocaleString('ko-KR')
const gem=`url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M7 3H17L22 9L12 21L2 9Z" fill="#e02c52" stroke="#8f1433" stroke-width="1.6" stroke-linejoin="round"/><path d="M7 3L9 9H15L17 3M9 9L12 20L15 9M2 9H22" fill="none" stroke="#ffc3cf" stroke-width="1.2" stroke-linejoin="round"/></svg>')}")`
const style=`
#petMenu#petMenu{width:min(95vw,900px);max-width:95vw;height:min(93dvh,630px);max-height:93dvh;box-sizing:border-box;padding:15px 17px;border:0;border-radius:22px;background:#fff8f0;color:#5d4233;overflow:hidden;word-break:keep-all}
#petMenu[open]{display:grid;grid-template-columns:270px minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;gap:10px 14px}
#petMenu::backdrop{background:#4a2c3a77}
#petMenu button{font:inherit;font-weight:800;color:inherit;border:0;cursor:pointer}
#petMenu button:focus-visible{outline:3px solid #a63a60;outline-offset:1px}
#petMenu .front{grid-column:1/-1;display:flex;align-items:center;gap:7px}
#petMenu h2{flex:1;min-width:0;margin:0;padding-left:4px;color:#a63a60;font-size:19px;letter-spacing:-.05em;white-space:nowrap}
#petMenu .purse{display:flex;align-items:center;gap:3px;height:32px;padding:0 10px 0 5px;border-radius:11px;background:#ffeccd;color:#6d5138;font-weight:800;font-size:14px;white-space:nowrap}
#petMenu .purse::before,#petMenu .cost [data-kind=miles]::before,#petMenu .cost [data-kind=ruby]::before{content:"";width:21px;height:21px;background:${coin} center/contain no-repeat}
#petMenu .purse[data-gem]{background:#ffe0e6;color:#8f1f3f}
#petMenu .purse[data-gem]::before,#petMenu .cost [data-kind=ruby]::before{background-image:${gem}}
#petMenu .front button{min-height:40px;padding:6px 13px;border-radius:13px;background:#f6e2d6;box-shadow:0 2px 0 #dfc0ae;color:#6d5138;font-size:14px}
#petMenu .try{display:flex;flex-direction:column;gap:8px;min-height:0}
#petMenu .mirror{position:relative;flex:1;min-height:0;border-radius:18px;background:radial-gradient(ellipse at 50% 104%,#fffaf2 38%,transparent 39%),#ffd9e0;overflow:hidden;display:grid;place-items:center}
#petMenu .mirror canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;touch-action:none;cursor:grab}
#petMenu .friends{display:flex;gap:5px}
#petMenu .friends button{flex:1;min-width:0;min-height:40px;padding:3px 2px;border-radius:12px;background:#f8e6da;box-shadow:0 2px 0 #e3c8b6;font-size:12px;letter-spacing:-.06em;line-height:1.15}
#petMenu .friends button[aria-pressed=true],#petMenu nav button[aria-pressed=true]{background:#c04a72;color:#fff;box-shadow:0 2px 0 #87294a}
#petMenu .goods{display:flex;flex-direction:column;gap:9px;min-height:0}
#petMenu nav{display:flex;gap:5px}
#petMenu nav button{flex:1;min-width:0;min-height:40px;padding:3px;border-radius:12px;background:#f8e6da;color:#7a5447;box-shadow:0 2px 0 #e3c8b6;font-size:14px;white-space:nowrap}
#petMenu .shelf{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(auto-fill,minmax(126px,1fr));gap:9px;align-content:start;padding:3px 5px 6px 3px;scrollbar-width:thin;scrollbar-color:#e3b9b9 transparent}
#petMenu .shelf button{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 5px 8px;border-radius:14px;background:#fffdf8;box-shadow:inset 0 0 0 2px #f4ddcf,0 3px 0 #e6cbbb;font-size:13.5px;letter-spacing:-.05em;line-height:1.2}
/* Sets already bought step back, so new ones stand out. */
#petMenu .shelf button[data-own]:not([aria-pressed=true]){background:#ebe7e4}
#petMenu .shelf button[data-own]:not([aria-pressed=true])>*{filter:grayscale(.75);opacity:.72}
#petMenu .shelf button[aria-pressed=true]{background:#ffe9ee;box-shadow:inset 0 0 0 3px #c04a72,0 3px 0 #87294a}
#petMenu .shelf canvas{width:100%;max-width:104px;aspect-ratio:1;display:block}
#petMenu .shelf i{display:block;width:100%;max-width:104px;aspect-ratio:1}
#petMenu .shelf small{font-size:12px;font-weight:700;color:#8d6654}
#petMenu .shelf small[data-own]{color:#1c7a5e}
#petMenu .deal{grid-column:1/-1;display:flex;align-items:center;gap:11px;padding:9px 10px 10px 14px;border-radius:16px;background:#ffeedd}
#petMenu .deal>div{flex:1;min-width:0}
#petMenu .deal b{font-size:16px;letter-spacing:-.04em}
#petMenu .deal p{margin:1px 0 5px;font-size:13px;font-weight:700;line-height:1.35;color:#86604f}
#petMenu .cost{display:flex;gap:4px;flex-wrap:wrap;min-height:26px;align-items:center;font-size:12.5px;font-weight:800}
#petMenu .cost span{display:flex;align-items:center;gap:3px;height:26px;padding:0 8px;border-radius:9px;background:#fffaf0}
#petMenu .cost [data-kind=miles],#petMenu .cost [data-kind=ruby]{padding-left:3px}
#petMenu .cost .short{background:#ffd9d0;color:#a2301f}
#petMenu [data-deal]{flex:none;min-width:116px;min-height:48px;padding:0 16px;border-radius:14px;background:#c04a72;color:#fff;box-shadow:0 3px 0 #87294a;font-size:15.5px}
#petMenu [data-deal]:disabled{background:#dcc3b6;color:#6b5042;box-shadow:0 2px 0 #c3a594;cursor:default}
@media(max-width:700px){
 #petMenu#petMenu{height:95dvh;max-height:95dvh;padding:11px}
 #petMenu[open]{grid-template-columns:minmax(0,1fr);grid-template-rows:auto 29dvh minmax(0,1fr) auto;gap:8px}
 #petMenu h2{font-size:17px}
 #petMenu .purse{font-size:13px;padding-right:8px}
 #petMenu nav button{font-size:13px}
 #petMenu .shelf{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
 #petMenu .shelf canvas,#petMenu .shelf i{max-width:82px}
 #petMenu .shelf button{font-size:12.5px;padding:4px 3px 7px}
 #petMenu .deal{padding:8px 9px 9px 11px;gap:8px}
 #petMenu [data-deal]{min-width:92px;padding:0 10px;font-size:14.5px}
}
@media(max-height:460px){#petMenu#petMenu{padding:8px 12px}#petMenu[open]{grid-template-columns:200px minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;gap:6px 10px}#petMenu nav button,#petMenu .friends button,#petMenu .front button{min-height:34px}#petMenu .deal p{display:none}#petMenu [data-deal]{min-height:40px}}
`
export type PetFamily={pets:()=>readonly PetId[],wear:(id:PetId,n?:number)=>boolean,current:(id:PetId)=>WornLook,refresh:()=>void}
type Context={state:()=>Settlement,save:()=>unknown,locked:()=>boolean,now:()=>number,family:PetFamily}
const gems=petClothes.findIndex(o=>o.ruby),lines=['어서 와! 오늘은 누구 옷을 고를까?','한 벌이면 친구들 모두 돌려 입을 수 있어.','루비는 광산에서 아주 가끔 나온대.']
// A look is either a set (its number) or a trail behind the paws.
type Pick={kind:'set'|'trail',n:number}
export function petMenu(ctx:Context,pictures:ReturnType<typeof petPictures>){
 const panel=document.createElement('dialog');panel.id='petMenu';panel.setAttribute('aria-labelledby','petMenuTitle')
 const tabs=[...seasons,'루비','발자취']
 panel.innerHTML=`<style>${style}</style><div class="front"><h2 id="petMenuTitle">몽실 펫 숍</h2><span class="purse" data-gem></span><span class="purse" data-miles></span><button data-close>닫기</button></div>
 <div class="try"><div class="mirror"></div><div class="friends" role="group" aria-label="입혀 볼 친구"></div></div>
 <div class="goods"><nav>${tabs.map((t,i)=>`<button data-tab="${i}">${t}</button>`).join('')}</nav><div class="shelf"></div></div>
 <div class="deal"><div role="status"><b></b><p></p><div class="cost"></div></div><button data-deal></button></div>`
 document.body.append(panel)
 const get=<E extends HTMLElement>(s:string)=>panel.querySelector<E>(s)!,shelf=get('.shelf'),friends=get('.friends'),deal=get<HTMLButtonElement>('[data-deal]')
 let tab=0,pick:Pick|undefined,pet:PetId='boksul',visits=0,message='',frame=0,drawn=-1
 // ---- the mirror: one turntable with the chosen friend
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,20),table=new T.Group(),models=new Map<PetId,ReturnType<typeof petModel>>();scene.add(table)
 const glitter=petSparkles(scene)
 let stage:ReturnType<typeof previewStage>|undefined,turned=0
 function mirror(){
  const look:WornLook=pick?.kind==='set'?`shop-${pick.n}`:ctx.family.current(pet)
  let m=models.get(pet);if(!m){m=petModel(scene,pet);contactShade(m.root,1.2)();models.set(pet,m)}
  if(table.children[0]!==m.root){for(const [id,o] of models)if(id!==pet)o.dress('base');table.clear();table.add(m.root)}
  m.dress(look);return m
 }
 function spin(){
  cancelAnimationFrame(frame);let last=0
  const step=(ms:number)=>{
   if(!panel.open)return
   frame=requestAnimationFrame(step)
   const queue=shelf.querySelector<HTMLElement>('i')
   // Pictures are drawn one a frame so the shelf opens at once.
   if(queue){const b=queue.closest<HTMLElement>('button')!,n=Number(b.dataset.n);queue.replaceWith(b.dataset.kind==='set'?pictures.outfit(n):pictures.trail(n))}
   if(ms-last<30)return
   const dt=Math.min(.06,(ms-last)/1000);last=ms;turned+=dt
   const m=mirror(),trail=pick?.kind==='trail',tall=pet==='dragon'
   if(!held)table.rotation.y=trail?turned*.9:-.3+.45*Math.sin(turned*.6)
   m.root.position.set(trail?.34:0,0,0);m.root.rotation.y=trail?Math.PI:0
   m.move(ms*.001,trail?dt*.7:0,dt)
   if(trail)glitter.leave(pick!.n,[m.root],dt,true)
   glitter.tick(dt)
   const half=trail?1.12:tall?1.02:.9
   camera.left=-half;camera.right=half;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix()
   camera.position.set(0,2.6,8);camera.lookAt(0,tall?.92:.78,0);stage!.render(scene,camera)
  }
  frame=requestAnimationFrame(step)
 }
 let held=false
 // ---- the shelves and the counter
 const chip=(text:string,kind:string,short:boolean)=>{const s=document.createElement('span');s.dataset.kind=kind;s.classList.toggle('short',short);s.textContent=text;return s}
 const list=():Pick[]=>tab===5?petTrails.map((_,n)=>({kind:'trail',n})):petClothes.flatMap((o,n)=>o.season===tab?[{kind:'set' as const,n}]:[])
 const priceOf=({kind,n}:Pick)=>{const o=kind==='set'?petClothes[n]!:undefined,r=o?o.ruby:petTrails[n]!.ruby;return r?'루비 '+r+'개':[o!.miles?num(o!.miles)+'마일':'',o!.wood?'재료':''].filter(Boolean).join(' + ')}
 function paint(){
  const s=ctx.state(),rack=rackOf(s),locked=ctx.locked()
  get('.purse[data-miles]').textContent=num(s.miles);get('.purse[data-gem]').textContent=num(rubies(s))
  if(!ctx.family.pets().includes(pet))pet=ctx.family.pets()[0]!
  if(friends.dataset.for!==ctx.family.pets().join()){
   friends.dataset.for=ctx.family.pets().join()
   friends.replaceChildren(...ctx.family.pets().map(id=>{const b=document.createElement('button');b.dataset.pet=id;b.textContent=petNames[id];b.onclick=()=>{pet=id;message='';paint()};return b}))
  }
  for(const b of friends.querySelectorAll<HTMLElement>('button'))b.setAttribute('aria-pressed',String(b.dataset.pet===pet))
  for(const b of panel.querySelectorAll<HTMLElement>('[data-tab]'))b.setAttribute('aria-pressed',String(Number(b.dataset.tab)===tab))
  if(drawn!==tab){
   drawn=tab;shelf.scrollTop=0
   shelf.replaceChildren(...list().map(p=>{
    const b=document.createElement('button');b.dataset.kind=p.kind;b.dataset.n=String(p.n)
    b.append(document.createElement('i'),(p.kind==='set'?petClothes:petTrails)[p.n]!.name,document.createElement('small'))
    b.onclick=()=>{pick=p;message='';paint()};return b
   }))
  }
  for(const b of shelf.querySelectorAll<HTMLElement>('button')){
   const p={kind:b.dataset.kind,n:Number(b.dataset.n)} as Pick,own=(p.kind==='set'?rack.owned:rack.trails).includes(p.n),small=b.querySelector('small')!
   b.setAttribute('aria-pressed',String(pick?.kind===p.kind&&pick.n===p.n));small.toggleAttribute('data-own',own);b.toggleAttribute('data-own',own)
   small.textContent=!own?priceOf(p):p.kind==='trail'?rack.trail===p.n?'쓰는 중':'가지고 있어':rack.wearing[pet]===p.n?'입고 있어':'가지고 있어'
  }
  const title=get('.deal b'),note=get('.deal p'),cost=get('.cost')
  if(!pick){title.textContent='몽실이';note.textContent=message;cost.replaceChildren('옷을 눌러서 입혀 봐!');deal.hidden=true;return}
  deal.hidden=false
  const {kind,n}=pick,item=(kind==='set'?petClothes:petTrails)[n]!
  title.textContent=item.name;note.textContent=message||item.note
  const own=(kind==='set'?rack.owned:rack.trails).includes(n)
  if(own){
   cost.replaceChildren(kind==='set'?'산 옷은 친구들 모두 입을 수 있어.':'친구들 모두에게 같이 나타나.')
   const on=kind==='set'?rack.wearing[pet]===n:rack.trail===n
   deal.textContent=on?kind==='set'?'벗기기':'끄기':kind==='set'?'입히기':'켜기';deal.disabled=locked;return
  }
  let short=false;const chips:HTMLElement[]=[],need=(text:string,type:string,lack:boolean)=>{short||=lack;chips.push(chip(text,type,lack))}
  if(kind==='set'){
   const o=petClothes[n]!,lack=petShort(s,n)
   if(o.ruby)need(rubies(s)+'/'+o.ruby,'ruby',lack.ruby)
   if(o.miles)need(num(o.miles),'miles',lack.miles)
   if(o.wood)need('나무 '+s.wood+'/'+o.wood,'wood',lack.wood)
   o.stock.forEach((k,i)=>{if(k)need(crops[i]+' '+(s.stock[i]??0)+'/'+k,'crop',lack.stock[i]!)})
  }else need(rubies(s)+'/'+petTrails[n]!.ruby,'ruby',rubies(s)<petTrails[n]!.ruby)
  cost.replaceChildren(...chips);deal.textContent='사기';deal.disabled=locked||short
 }
 deal.onclick=()=>{
  if(!pick||ctx.locked())return
  const s=ctx.state(),rack=rackOf(s),{kind,n}=pick
  if(kind==='set'){
   if(rack.owned.includes(n)){const off=shopLook(ctx.family.current(pet))===n;message=ctx.family.wear(pet,off?undefined:n)?off?'원래 모습으로 돌아왔어.':petNames[pet]+', 정말 잘 어울려!':'지금은 갈아입힐 수 없어.'}
   else if(!buyPetClothes(s,n)){ctx.save();ctx.family.wear(pet,n);message='고마워! '+petNames[pet]+'한테 바로 입혀 줬어.'}
  }else if(rack.trails.includes(n)){usePetTrail(s,rack.trail===n?-1:n);ctx.save();ctx.family.refresh();message=rackOf(s).trail===n?'이제 걸을 때마다 나타날 거야.':'살짝 꺼 뒀어.'}
  else if(!buyPetTrail(s,n)){ctx.save();ctx.family.refresh();message='고마워! 밖에 나가서 같이 걸어 봐.'}
  paint()
 }
 for(const b of panel.querySelectorAll<HTMLButtonElement>('[data-tab]'))b.onclick=()=>{tab=Number(b.dataset.tab);pick=undefined;message=lines[visits%lines.length]!;paint()}
 get('[data-close]').onclick=()=>panel.close()
 panel.onclose=()=>{for(const m of models.values())m.dress('base')}
 panel.onkeydown=e=>{e.stopPropagation();if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault()}
 return {open:()=>panel.open,show(n?:number,hello?:string){
  if(panel.open)return
  if(!stage){studioLight(scene);stage=previewStage(520,520,{get:()=>table.rotation.y,set:a=>{held=true;table.rotation.y=a}});stage.mount(get('.mirror'));stage.canvas.addEventListener('lostpointercapture',()=>{held=false})}
  const o=n===undefined?undefined:petClothes[n]
  tab=o?.season??seasonOf(new Date(ctx.now()).getMonth());pick=o&&n!==gems?{kind:'set',n:n!}:o?{kind:'set',n:gems}:undefined;message=hello??(pick?'':lines[visits%lines.length]!);visits++
  panel.showModal();paint();spin();get<HTMLButtonElement>('[data-tab="'+tab+'"]').focus({preventScroll:true})
 }}
}
