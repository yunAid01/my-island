import * as T from 'three'
import {bagOf,buyLamp,buyPick,helmet,holdPick,ores,picks,pickShort,ruby,sellOre} from '../../world/forge/mine.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import {joiner} from '../parts/house-kit.ts'
import {lampHelmet,orePiece,pickaxe} from './mine-gear.ts'
import {previewStage} from '../draw/preview-stage.ts'
import {coin} from '../plaza/town-coin.ts'

const num=(n:number)=>n.toLocaleString('ko-KR')
const style=`
#mineMenu#mineMenu{width:min(94vw,820px);max-width:94vw;height:min(92dvh,600px);max-height:92dvh;box-sizing:border-box;padding:16px 18px;border:0;border-radius:22px;background:#fffaea;color:#5d4233;overflow:hidden;word-break:keep-all}
#mineMenu[open]{display:flex;flex-direction:column;gap:11px}
#mineMenu::backdrop{background:#2e2a3a77}
#mineMenu button{font:inherit;font-weight:800;color:inherit;border:0;cursor:pointer}
#mineMenu button:focus-visible{outline:3px solid #23786b;outline-offset:1px}
#mineMenu .front{display:flex;align-items:center;gap:8px;flex:none}
#mineMenu h2{flex:1;min-width:0;margin:0;padding-left:4px;color:#1c6a58;font-size:19px;letter-spacing:-.05em;white-space:nowrap}
#mineMenu .purse{display:flex;align-items:center;gap:3px;height:32px;padding:0 10px 0 5px;border-radius:11px;background:#fff0c4;color:#6d5138;font-weight:800;font-size:14px;white-space:nowrap}
#mineMenu .purse::before,#mineMenu .cost [data-kind=miles]::before{content:"";width:22px;height:22px;background:${coin} center/contain no-repeat}
#mineMenu .front button{min-height:40px;padding:6px 13px;border-radius:13px;background:#f1e5c8;box-shadow:0 2px 0 #d9c49c;color:#6d5138;font-size:14px}
#mineMenu nav{display:flex;gap:6px;flex:none}
#mineMenu nav button{flex:1;min-height:42px;border-radius:13px;background:#f3ead0;color:#7a5f49;box-shadow:0 2px 0 #dfcda3;font-size:15px}
#mineMenu nav button[aria-pressed=true]{background:#1f7d69;color:#fffbe8;box-shadow:0 2px 0 #125445}
#mineMenu .shelf{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:start;padding:3px 5px 6px 3px;scrollbar-width:thin;scrollbar-color:#dcc48f transparent}
#mineMenu .shelf[hidden]{display:none}
#mineMenu .card{display:grid;grid-template-columns:92px 1fr;gap:4px 12px;align-items:center;padding:10px 12px 11px 10px;border-radius:16px;background:#fffdf4;box-shadow:inset 0 0 0 2px #f0e1bd,0 3px 0 #dfcba0}
#mineMenu .card[data-on=true]{background:#ffecc0;box-shadow:inset 0 0 0 3px #1f7d69,0 3px 0 #125445}
#mineMenu .card i{width:92px;height:92px;border-radius:13px;background:#f6e9c8;overflow:hidden}
#mineMenu .card canvas{display:block;width:100%;height:100%}
#mineMenu .card b{font-size:16px;letter-spacing:-.04em}
#mineMenu .card p{margin:2px 0 5px;font-size:12.8px;font-weight:700;line-height:1.35;color:#86694f}
#mineMenu .luck{display:flex;gap:10px;font-size:12.3px;font-weight:800;color:#6d5138}
#mineMenu .luck em{font-style:normal;color:#c8861a;letter-spacing:.04em}
#mineMenu .deal{grid-column:1/-1;display:flex;align-items:center;gap:8px}
#mineMenu .cost{flex:1;display:flex;gap:4px;flex-wrap:wrap}
#mineMenu .cost span{display:flex;align-items:center;gap:4px;height:26px;padding:0 8px;border-radius:9px;background:#fbeecb;font-size:12.5px;font-weight:800}
#mineMenu .cost [data-kind=miles]{padding-left:3px;gap:2px}
#mineMenu .cost .short{background:#ffe1d6;color:#a2301f}
#mineMenu .cost s{width:11px;height:11px;border-radius:3px;background:var(--ore);rotate:45deg}
#mineMenu .deal button{min-height:40px;padding:0 15px;border-radius:12px;background:#1f7d69;color:#fffbe8;box-shadow:0 3px 0 #125445;font-size:14px;white-space:nowrap}
#mineMenu .deal button:disabled{background:#cdbd9b;color:#5f4c37;box-shadow:0 2px 0 #b6a27b;cursor:default}
#mineMenu .keeper{margin:0;flex:none;min-height:20px;font-size:13.5px;font-weight:800;color:#1c6a58}
@media(max-width:620px){
 #mineMenu#mineMenu{height:94dvh;max-height:94dvh;padding:12px 11px;gap:8px}
 #mineMenu h2{font-size:17px}
 #mineMenu .shelf{grid-template-columns:1fr;gap:8px}
 #mineMenu .card{grid-template-columns:76px 1fr;padding:8px 10px 10px 8px}
 #mineMenu .card i{width:76px;height:76px}
}
@media(max-height:460px){#mineMenu#mineMenu{padding:9px 13px;gap:6px}#mineMenu nav button{min-height:36px}}
`
const lines=['어서 와! 오늘 흙먼지 냄새가 참 좋지?','곡괭이는 손에 맞는 게 제일이야.','루비는 안 사. 그렇게 귀한 건 네가 간직해야지!']
// Small pictures of the real tools and stones, drawn once.
function pictures(){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-.72,.72,.72,-.72,.05,12),made=new Map<string,HTMLCanvasElement>()
 scene.add(new T.HemisphereLight(0xffffff,0xe2bd95,2.3));const sun=new T.DirectionalLight(0xfff2dc,2.2);sun.position.set(-2,4,5);scene.add(sun)
 camera.position.set(0,.5,5);camera.lookAt(0,0,0)
 const stage=previewStage(184,184)
 return (id:string)=>{
  let c=made.get(id);if(c)return c
  const i=Number(id.slice(1)),form=new T.Group();let extra:T.Mesh|undefined
  if(id[0]==='p'){const m=pickaxe(i);m.rotation.set(0,.3,-.6);m.position.set(-.2,-.22,0);m.scale.setScalar(.93);form.add(m)}
  else if(id[0]==='o'){const k=joiner(620+i);orePiece(k,i,0,0,0,1);extra=k.bake('ore');extra.scale.setScalar(2.5);extra.position.y=i>3?-.4:-.28;extra.rotation.y=.4;form.add(extra)}
  else{const h=lampHelmet();h.scale.setScalar(.58);h.position.y=-.38;h.rotation.set(.12,.45,0);form.add(h)}
  scene.add(form);stage.render(scene,camera);scene.remove(form);extra?.geometry.dispose()
  made.set(id,c=stage.snapshot(184));return c
 }
}
type Context={state:()=>Settlement,save:()=>unknown,locked:()=>boolean}
export function mineMenu(ctx:Context){
 const panel=document.createElement('dialog');panel.id='mineMenu';panel.setAttribute('aria-labelledby','mineMenuTitle')
 const card=(id:string,name:string,note:string,extra:string,buttons:string)=>`<div class="card" data-card="${id}"><i></i><div><b>${name}</b><p>${note}</p>${extra}</div><div class="deal"><div class="cost"></div>${buttons}</div></div>`
 const luck=(i:number)=>`<div class="luck"><span>귀한 광물 <em>${'★'.repeat(i+1)}${'☆'.repeat(4-i)}</em></span><span>${picks[i]!.hits}번이면 와르르</span></div>`
 panel.innerHTML=`<style>${style}</style><div class="front"><h2 id="mineMenuTitle">곡괭이 상회</h2><span class="purse"></span><button data-close>닫기</button></div>
 <nav><button data-tab="0">곡괭이</button><button data-tab="1">광물 팔기</button></nav>
 <div class="shelf" data-shelf="0">${picks.map((p,i)=>card('p'+i,p.name,p.note,luck(i),`<button data-pick="${i}"></button>`)).join('')}${card('h0',helmet.name,helmet.note,'','<button data-lamp></button>')}</div>
 <div class="shelf" data-shelf="1">${ores.map((o,i)=>card('o'+i,o.name,'','',o.sell?`<button data-one="${i}">하나 팔기</button><button data-all="${i}">모두 팔기</button>`:'')).join('')}</div>
 <p class="keeper" role="status"></p>`
 document.body.append(panel)
 const get=<E extends HTMLElement>(s:string)=>panel.querySelector<E>(s)!,all=<E extends HTMLElement>(s:string)=>[...panel.querySelectorAll<E>(s)]
 let picture:ReturnType<typeof pictures>|undefined,tab=0,visits=0
 const chip=(text:string,kind:string,short:boolean,color?:number)=>{const s=document.createElement('span');s.dataset.kind=kind;s.classList.toggle('short',short);if(color!==undefined){const d=document.createElement('s');d.style.setProperty('--ore','#'+color.toString(16).padStart(6,'0'));s.append(d)}s.append(text);return s}
 function paint(message?:string){
  const s=ctx.state(),bag=bagOf(s),locked=ctx.locked()
  get('.purse').textContent=num(s.miles)
  for(const b of all('[data-tab]'))b.setAttribute('aria-pressed',String(Number(b.dataset.tab)===tab))
  for(const d of all('[data-shelf]'))d.hidden=Number(d.dataset.shelf)!==tab
  for(const b of all<HTMLButtonElement>('[data-pick]')){
   const i=Number(b.dataset.pick),own=bag.picks.includes(i),box=b.closest<HTMLElement>('.card')!,lack=pickShort(s,i),p=picks[i]!
   box.dataset.on=String(own&&bag.pick===i)
   box.querySelector('.cost')!.replaceChildren(...own?[]:[chip(p.miles?num(p.miles):'무료','miles',lack.miles),...p.needs.flatMap((n,k)=>n?[chip(ores[k]!.name+' '+bag.ores[k]+'/'+n,'ore',lack.ores[k]!,ores[k]!.color)]:[])])
   b.textContent=own?bag.pick===i?'들고 있어':'이걸로 들기':'사기';b.disabled=locked||own&&bag.pick===i||!own&&(lack.miles||lack.ores.some(Boolean))
  }
  const lamp=get<HTMLButtonElement>('[data-lamp]');lamp.closest<HTMLElement>('.card')!.dataset.on=String(bag.lamp)
  lamp.closest('.card')!.querySelector('.cost')!.replaceChildren(...bag.lamp?[]:[chip(num(helmet.miles),'miles',s.miles<helmet.miles)])
  lamp.textContent=bag.lamp?'광산에서 써':'사기';lamp.disabled=locked||bag.lamp||s.miles<helmet.miles
  ores.forEach((o,i)=>{
   const box=get('[data-card=o'+i+']'),n=bag.ores[i]!
   box.querySelector('p')!.textContent=i===ruby?'팔지 않고 간직하는 보석. 몽실 펫 숍에서 쓸 수 있어.':'하나에 '+o.sell+'마일'
   box.querySelector('.cost')!.replaceChildren(chip(n+'개 있어','ore',false,o.color))
   for(const b of box.querySelectorAll<HTMLButtonElement>('button'))b.disabled=locked||!n
   const every=box.querySelector('[data-all]');if(every)every.textContent=n>1?'모두 '+num(n*o.sell)+'마일':'모두 팔기'
  })
  if(message!==undefined)get('.keeper').textContent=message
  picture??=pictures()
  for(const box of all('[data-card]')){const i=box.querySelector('i')!;if(!i.firstChild&&!box.parentElement!.hidden)i.append(picture(box.dataset.card!))}
 }
 const done=(ok:boolean,text:string)=>{if(ok)ctx.save();paint(ok?text:'지금은 바꿀 수 없어.')}
 for(const b of all('[data-tab]'))b.onclick=()=>{tab=Number(b.dataset.tab);paint()}
 for(const b of all('[data-pick]'))b.onclick=()=>{
  if(ctx.locked())return paint('저장 상태를 확인해 줘.')
  const i=Number(b.dataset.pick),s=ctx.state()
  if(bagOf(s).picks.includes(i))done(holdPick(s,i),picks[i]!.name+'로 바꿔 들었어.')
  else done(!buyPick(s,i),picks[i]!.name+', 좋은 선택이야! 바로 들려 줄게.')
 }
 get('[data-lamp]').onclick=()=>{if(!ctx.locked())done(!buyLamp(ctx.state()),'광산에 들어가면 저절로 불이 켜질 거야.')}
 const sell=(k:number,n:number)=>{if(ctx.locked())return;const got=sellOre(ctx.state(),k,n);done(got>0,ores[k]!.name+' '+n+'개를 '+num(got)+'마일에 샀어. 고마워!')}
 for(const b of all('[data-one]'))b.onclick=()=>sell(Number(b.dataset.one),1)
 for(const b of all('[data-all]'))b.onclick=()=>{const k=Number(b.dataset.all);sell(k,bagOf(ctx.state()).ores[k]!)}
 get('[data-close]').onclick=()=>panel.close()
 panel.onkeydown=e=>{e.stopPropagation();if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault()}
 return {open:()=>panel.open,show(which=0,item?:string){
  if(panel.open)return
  tab=which;panel.showModal();paint(lines[visits++%lines.length])
  const at=item?get('[data-card='+item+']'):undefined;at?.scrollIntoView({block:'nearest'});(at?.querySelector<HTMLButtonElement>('button:not(:disabled)')??get<HTMLButtonElement>('[data-tab="'+tab+'"]')).focus({preventScroll:true})
 }}
}
