import * as T from 'three'
import {crops,duration,perform,prices,settlement,stage,upgradeCost,type Action} from '../world/settlement.ts'
import {span} from '../world/harbor.ts'
import {trees} from '../world/walk.ts'
import {plotCenters} from './homestead.ts'
import {settlementView,site} from './settlement-view.ts'

type Host={
 home:T.Scene,orchard:T.Group[],active:()=>number,player:()=>T.Group,
 onHome:()=>boolean,reset:()=>void,notice:(v:string)=>void,focus:T.Vector3,
 now:()=>number
}
const key='kkuik.homestead.v1'
const el=(id:string)=>document.getElementById(id)!
const button=(id:string,label:string,disabled=false)=>`<button data-job="${id}" ${disabled?'disabled':''}>${label}</button>`
const owners=['윤꾸익','박꾸익']
const tabs=['텃밭','벌목','건축','마일 상점']
export function workshop(ctx:Host){
 const load=()=>{try{return settlement(localStorage.getItem(key))}catch{return settlement(null)}}
 let s=load(),page=-1,seed=0,lastSecond=-1
 const draw=settlementView(ctx.home,ctx.orchard)
 const panel=document.createElement('dialog')
 panel.id='studio'
 document.body.append(panel)
 let pending:typeof s|undefined
 let job='',start=-2,index=0,temporary=false
 const working=()=>job!==''
 const distance=(x:number,z:number)=>Math.hypot(ctx.player().position.x-x,ctx.player().position.z-z)
 const nearest=()=>trees.map(([x,z],i)=>({i,d:distance(x*span,z*span)}))
  .filter(({i})=>s.cut[i]!<=Date.now()).sort((a,b)=>a.d-b.d)[0]
 function save(){
  try{localStorage.setItem(key,JSON.stringify(s));temporary=false}
  catch{temporary=true;ctx.notice('저장 공간이 부족해 이번 접속 동안만 유지돼.')}
 }
 function award(miles:number){perform(s,{type:'catch',i:miles},Date.now());save()}
 function inventory(){
  return `공동 창고 · ${s.miles}마일 · 목재 ${s.wood}개<br>낚싯대 · 삽 · 망치${s.axe?' · 도끼':''}${s.can?' · 물뿌리개':''}<br>${crops.map((c,i)=>c+' '+s.stock[i]).join(' · ')}`
 }
 function move(x:number,z:number,d:number){
  const actor=ctx.player()
  actor.position.set(x,0,z+d)
  actor.rotation.y=Math.PI
  ctx.focus.copy(actor.position);ctx.focus.y+=1.26
  ctx.reset()
 }
 function act(a:Action){
  const {type,i}=a
  const previous=type==='harvest'||type==='water'?structuredClone(s):undefined
  if(!perform(s,a,Date.now()))return
  save()
  if(type==='sell'||type==='axe'||type==='can'){show(page);return}
  panel.close()
  pending=previous
  start=ctx.now();index=i;job=type
  if(type==='chop'){
   const [x,z]=trees[i]!
   move(x*span,z*span,2.04)
  }else if(type==='upgrade')move((i?4:-4)*span,-4*span,4.91)
  else if(type==='build')move(site.x,site.z,4.71)
  else{
   const [x,z]=plotCenters[i]!
   move(x,z,1.34)
  }
  el('game').classList.add('working')
 }
 function field(){
  const now=Date.now()
  return '<p>씨앗은 무료야. 땅을 파고 심은 다음 한 번만 물을 줘.</p><div class="seeds">'+crops.map((c,i)=>button('seed'+i,(i===seed?'✓ ':'')+c)).join('')+'</div>'+
   s.plots.map((p,i)=>{
    const n=stage(p,now),left=Math.ceil(((duration[p.crop]??0)+p.watered-now)/1000)
    const state=n<0?p.dug?'고른 흙':'빈 밭':crops[p.crop]+(n===0?' 씨앗':n===3?' 익었어':' · '+left+'초')
    const option=n<0?p.dug?button('plant'+i,crops[seed]+' 심기'):button('dig'+i,'삽질'):
     n===0?s.can?button('water'+i,'물 주기'):button('tab3','물뿌리개 사러 가기'):n===3?button('harvest'+i,'수확 +20'): '자라는 중'
    return '<div><span>'+(i+1)+'번 · '+state+'</span>'+option+'</div>'
   }).join('')
 }
 function content(){
  if(page===0)return field()
  if(page===1){
   const target=nearest()
   const seconds=Math.ceil((Math.min(...s.cut)-Date.now())/1000)
   return '<p>가까운 사과나무로 이동해서 벨 거야. 한 그루에서 목재 3개와 30마일을 얻고, 3분 뒤 새 나무가 자라.</p>'+
    (!s.axe?button('tab3','도끼 사러 가기'):target?button('chop'+target.i,'도끼로 나무 베기'):seconds+'초 뒤에 다시 벨 수 있어.')
  }
  if(page===2)return '<p>남서쪽 빈 부지에 둘만의 별채를 짓거나 기존 집에 현관, 돌출창, 지붕 탑을 차례로 추가해.</p>'+
   ['공동 별채',...owners].map((owner,j)=>{
    const level=j?s.levels[j-1]!:Number(s.built)
    const cost=j?upgradeCost(level):prices.build
    const done=j?level===3:s.built
    return '<div><span>'+owner+(j?' · '+level+'단계':'')+'<br><small>'+(done?'완공':cost.wood+' 목재 · '+cost.miles+'마일')+'</small></span>'+
     (done?button('visit'+j,'집 보기'):button(j?'upgrade'+(j-1):'build0',j?'증축':'새로 짓기',s.wood<cost.wood||s.miles<cost.miles))+'</div>'
   }).join('')
  return '<p>낚시 +10 · 첫 발견 +25 · 희귀 +45마일<br>누적 낚시 '+s.caught+'회 · 수확 '+s.harvested+'회</p>'+
   (['axe','can'] as const).map((tool,i)=>'<div>'+(i?'물뿌리개':'도끼')+button(tool+'0',s[tool]?'보유 중':prices[tool]+'마일 구매',s[tool]||s.miles<prices[tool])+'</div>').join('')+
   crops.map((c,i)=>'<div>'+c+' × '+s.stock[i]+button('sell'+i,'판매 +'+prices.sale[i],!s.stock[i])+'</div>').join('')
 }
 function show(tab=-1){
  ctx.reset();page=tab;lastSecond=Math.floor(Date.now()/1000)
  const wheel=page<0
  panel.classList.toggle('radial',wheel)
  panel.innerHTML='<section><b>'+owners[ctx.active()]+' · '+s.miles+'마일 · 목재 '+s.wood+'</b>'+button('close','닫기')+'</section>'+
   (wheel?'<div class="wheel">'+['🎣 낚시','🪓 도끼','🔨 건축','🎒 가방','🪙 상점','🌱 텃밭'].map((l,i)=>button(['fish','tab1','tab2','satchel','tab3','tab0'][i]!,l)).join('')+'<strong>도구</strong></div>':
    '<nav>'+tabs.map((label,i)=>button('tab'+i,label,i===page)).join('')+'</nav><article>'+content()+'</article>')+
   (temporary?'<small>이번 접속 동안만 저장돼요</small>':'')
  if(!panel.open)panel.showModal()
 }
 panel.onclick=e=>{
  const code=(e.target as HTMLElement).closest('button')?.dataset.job
  if(!code)return
  if(code==='close'){panel.close();return}
  if(code==='fish'||code==='satchel'){panel.close();el(code).click();return}
  if(!ctx.onHome()){panel.close();ctx.notice('농사와 공사는 꾸익 섬에서 할 수 있어!');return}
  const i=Number(code.slice(-1)),type=code.slice(0,-1)
  if(type==='tab'){show(i);return}
  if(type==='seed'){seed=i;show(0);return}
  if(type==='visit'){
   panel.close()
   if(i)move((i===1?-4:4)*span,-4*span,6.4)
   else move(site.x,site.z,6.4)
   return
  }
  act({type:type as Action['type'],i,crop:seed})
 }
 panel.onclose=ctx.reset
 window.addEventListener('storage',e=>{if(e.key===key){s=load();if(panel.open)show(page)}})
 function tick(t:number){
  const dt=t-start
  if(job&&dt>=1.65){
   el('game').classList.remove('working')
   ctx.notice(job==='chop'?'목재 3개 · +30마일':job==='harvest'?'수확 완료 · +20마일':job==='water'?'물 주기 완료! 자라는 동안 산책할까?':'완료! T로 도구를 열어 봐.')
   job=''
  }
  if(panel.open&&(page===0||page===1)&&lastSecond!==Math.floor(Date.now()/1000)){
   lastSecond=Math.floor(Date.now()/1000)
   const article=panel.querySelector('article')!
   const next=document.createElement('article')
   next.innerHTML=content()
   // Keep unrelated controls stable while crop and regrowth timers advance.
   next.childNodes.forEach((row,i)=>{
    const old=article.childNodes[i]
    if(old&&!old.isEqualNode(row))old.replaceWith(row.cloneNode(true))
   })
  }
  draw(job&&pending&&dt<.85?pending:s,t,job,index,dt)
  return {action:job==='upgrade'?'build':job,dt}
 }
 const blocked=(x:number,z:number)=>s.built&&Math.abs(x-site.x)<4.2&&Math.abs(z-site.z)<3.5
 return {show,tick,inventory,award,working,blocked,open:()=>panel.open}
}
