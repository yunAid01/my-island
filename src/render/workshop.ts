import {islandStorage,seatNames} from './island-storage.ts'
import {questBook} from './quest-book.ts'
import {availability,craft,recipes} from '../world/workbench.ts'
import {fieldShortcut} from '../world/field-shortcut.ts'
import type {Tool} from '../world/equipment.ts'
import {yardBook} from './yard-book.ts'
import {yardEditor} from './yard-editor.ts'
import {yardIcon} from './yard-icons.ts'
import {yardCell} from '../world/yard.ts'
import {atCounter,stores,trade} from '../world/port-shops.ts'
import {ids,names,type Region} from '../world/terrain.ts'
import {colors} from './port-stall.ts'
import {drawCrest} from './island-crest.ts'
import type {Walk} from './autowalk.ts'
import {market,shop} from './market.ts'
import * as T from 'three'
import {crops,duration,perform,prices,settlement,stage,upgradeCost,type Action} from '../world/settlement.ts'
import {span} from '../world/harbor.ts'
import {trees} from '../world/walk.ts'
import {plotCenters} from './homestead.ts'
import {settlementView,site} from './settlement-view.ts'

import {farmAction,type sharedGarden} from './garden-sync.ts'
import {farmContact,farmDuration,farmMotion} from '../world/farm-motion.ts'
import type {Pose} from '../world/pair.ts'

type Host={
 garden:ReturnType<typeof sharedGarden>|null,
 profile:import('./profile.ts').Profile|null,
 region:()=>Region,variant:()=>number,
 people:()=>readonly {x:number,z:number}[],home:T.Scene,orchard:T.Group[],active:()=>number,player:()=>T.Group,
 onHome:()=>boolean,reset:()=>void,notice:(v:string)=>void,walk:Walk,enter:(id:number,level:number)=>void,
 now:()=>number
}
const key='kkuik.homestead.v1'
const el=(id:string)=>document.getElementById(id)!
const button=(id:string,label:string,disabled=false)=>`<button data-job="${id}" ${disabled?'disabled':''}>${label}</button>`
const tabs=['텃밭','벌목','건축','마일 상점']
const bench=5
export function workshop(ctx:Host){
 const owners=seatNames()
 const book=yardBook(ctx.profile)
 const load=()=>{
  let raw=null
  try{raw=islandStorage.getItem(key)}catch{ /* no local store */ }
  book.restore(raw)
  return settlement(raw)
 }
 let s=ctx.profile?.state.home??load(),page=-1,seed=0,lastSecond=-1
 market(ctx.home)
 const atPort=()=>atCounter(ctx.region(),ctx.variant(),ctx.player().position)
 const atShop=()=>ctx.onHome()&&distance(shop.x,shop.z)<2.25
 const draw=settlementView(ctx.home,ctx.orchard)
 const panel=document.createElement('dialog')
 panel.id='studio'
 document.body.append(panel)
 const farmTime=()=>ctx.garden?.now()??Date.now()
 const motion=farmMotion()
 let pending:{i:number,old:typeof s.plots[number]}|undefined,requesting=false
 const peerAge=(p:Pose)=>farmAction(p.action)?motion.age(ctx.now()):p.age
 function observe(p:Pose|null){
  motion.observe(p&&farmAction(p.action)?p:null,ctx.now(),s.plots,ctx.garden?.revision()??0)
  ctx.garden?.tick(p?.garden??0)
 }
 let job='',start:number|undefined,index=0,temporary=false
 const visiblePlots=(t:number)=>motion.display(s.plots,t,requesting||(job&&t-(start??t)<farmContact)?pending:undefined)
 let fieldKey=''
 const working=()=>requesting||job!==''
 const distance=(x:number,z:number)=>Math.hypot(ctx.player().position.x-x,ctx.player().position.z-z)
 const nearest=()=>trees.map(([x,z],i)=>({i,d:distance(x*span,z*span)}))
  .filter(({i})=>s.cut[i]!<=Date.now()).sort((a,b)=>a.d-b.d)[0]
 function save(){
  if(ctx.profile){temporary=!ctx.profile.change();return}
  try{islandStorage.setItem(key,book.encode(s));temporary=false}
  catch{temporary=true;ctx.notice('저장 공간이 부족해 이번 접속 동안만 유지돼.')}
 }
 const quest=questBook(ctx.profile,ctx.active,s,save,ctx.notice)
 const yard=yardEditor({home:ctx.home,book,stock:()=>s,active:ctx.active,people:ctx.people,reset:ctx.reset,
  save:()=>{save();if(ctx.profile)void ctx.profile.flush();return !temporary},
  visit:()=>{
   const {x,z}=yardCell(ctx.active(),4,3)
   move(x,z,1.02,()=>ctx.notice('마당에 도착했어. 가방에서 소품을 더 꺼내 봐!'))
  }})
 function yardButton(host:HTMLElement){
  if(!ctx.onHome())return
  const entry=document.createElement('button')
  entry.id='openYard'
  entry.innerHTML=yardIcon('bloom')+'마당 꾸미기'
  entry.onclick=()=>{host.closest('dialog')?.close();yard.show()}
  host.querySelector('h3')!.after(entry)
 }
 function spend(type:'cast'|'loot'|'letter',i=0){
  if(!perform(s,{type,i},Date.now()))return false
  save();return true
 }
 function award(miles:number){perform(s,{type:'catch',i:miles},Date.now());save()}
 function inventory(){return s}
 function move(x:number,z:number,d:number,arrive=()=>{}){
  ctx.walk(x,z+d,()=>{ctx.player().rotation.y=Math.PI;arrive()})
 }
 function act(a:Action){
  const {type,i}=a
  if(type==='bait'||type==='sell'||type==='axe'||type==='can'){
   if(!atShop()){ctx.notice('가게 앞에서만 거래할 수 있어.');return}
   if(perform(s,a,Date.now()))save()
   show(3);return
  }
  panel.close()
  async function begin(){
   const farm=farmAction(type)
   if(farm){
    const pos=ctx.player().position,[x,z]=plotCenters[i]!
    if(Math.hypot(pos.x-x,pos.z-z-1.34)>.12){ctx.notice('밭 앞이 막혔어. 자리가 나면 다시 시도해 줘.');return}
    if(ctx.profile?.locked()||(ctx.garden&&ctx.profile&&!ctx.profile.ready())){ctx.notice('새 기록을 불러온 뒤 텃밭을 돌봐 줘.');return}
    pos.x=x;pos.z=z+1.34
   }
   pending=farm?{i,old:{...s.plots[i]!}}:undefined
   if(farm&&ctx.garden){
    requesting=true;el('game').classList.add('working')
    try{
     if(!await ctx.garden.apply(a)){
      ctx.notice('밭 상태가 바뀌었거나 도구가 부족해. 텃밭을 다시 확인해 줘.');return
     }
    }catch{ctx.notice('공동 텃밭 연결을 확인해 줘. 다시 불러오는 중이야.');void ctx.garden.refresh().catch(()=>{});return}
    finally{requesting=false;el('game').classList.remove('working')}
   }else{
    if(!perform(s,a,Date.now()+(type==='water'?farmContact*1000:0))){ctx.notice('필요한 도구와 재료를 확인해 줘.');return}
    save()
   }
   start=undefined;index=i;job=type
   el('game').classList.add('working')
  }
  if(type==='chop'){
   const [x,z]=trees[i]!
   move(x*span,z*span,2.04,begin)
  }else if(type==='upgrade')move((i?4:-4)*span,-4*span,4.91,begin)
  else if(type==='build')move(site.x,site.z,4.71,begin)
  else{
   const [x,z]=plotCenters[i]!
   move(x,z,1.34,begin)
  }
 }
 function field(){
  const now=farmTime(),plots=visiblePlots(ctx.now())
  fieldKey=JSON.stringify(plots)
  return '<p>씨앗은 무료야. 땅을 파고 심은 다음 한 번만 물을 줘.</p><div class="seeds">'+crops.map((c,i)=>button('seed'+i,(i===seed?'✓ ':'')+c)).join('')+'</div>'+
   plots.map((p,i)=>{
    const n=stage(p,now),left=Math.ceil(((duration[p.crop]??0)+p.watered-now)/1000)
    const state=n<0?p.dug?'고른 흙':'빈 밭':crops[p.crop]+(n===0?' 씨앗':n===3?' 익었어':' · '+left+'초')
    const option=n<0?p.dug?button('plant'+i,crops[seed]+' 심기'):button('dig'+i,'삽질'):
     n===0?s.can?button('water'+i,'물 주기'):button('tab3','물뿌리개 사러 가기'):n===3?button('harvest'+i,'수확 +20'): '자라는 중'
    return '<div><span>'+(i+1)+'번 · '+state+'</span>'+option+'</div>'
   }).join('')
 }
 function content(){
  if(page===bench)return '<p><b>제작대</b> · 목재와 마일로 도구를 만들어요.<br>강화한 검과 창은 야외 공격력 +1, 던전에서는 기본 공격력이에요.</p>'+
   recipes.map(plan=>{
    const reason=availability(s,plan)
    return '<div><span>'+plan.name+'<br><small>목재 '+plan.wood+'개 · '+plan.miles+'마일</small></span>'+
     button('craft-'+plan.id,reason||'만들기',!!reason)+'</div>'
   }).join('')+
   '<small role="status">첫 목재는 꾸익 섬 항구의 첫 항해 꾸러미에서 얻을 수 있어요.</small>'
  if(page===0)return field()
  if(page===1){
   const target=nearest()
   const seconds=Math.ceil((Math.min(...s.cut)-Date.now())/1000)
   return '<p>가까운 사과나무로 이동해서 벨 거야. 한 그루에서 목재 3개와 30마일을 얻고, 3분 뒤 새 나무가 자라.</p>'+
    (!s.axe?button('tab3','도끼 사러 가기'):target?button('chop'+target.i,'도끼로 나무 베기'):seconds+'초 뒤에 다시 벨 수 있어.')
  }
  if(page===2)return '<p>'+button('yard','마당 꾸미기')+' '+button('bench','제작대')+'</p><p>집 앞에 도착하면 들어가서 실내를 꾸며 봐. 남서쪽에는 공동 별채도 지을 수 있어.</p>'+
   ['공동 별채',...owners].map((owner,j)=>{
    const level=j?s.levels[j-1]!:Number(s.built)
    const cost=j?upgradeCost(level):prices.build
    const done=j?level===3:s.built
    return '<div><span style="flex:1">'+owner+(j?' · '+level+'단계':'')+'<br><small>'+(done?'완공':cost.wood+' 목재 · '+cost.miles+'마일')+'</small></span>'+
     (j||done?button('visit'+j,'집 보기'):'')+
     (done?'':button(j?'upgrade'+(j-1):'build0',j?'증축':'새로 짓기',s.wood<cost.wood||s.miles<cost.miles))+'</div>'
   }).join('')
  return '<p>낚시 +10 · 첫 발견 +25 · 희귀 +45마일<br>누적 낚시 '+s.caught+'회 · 수확 '+s.harvested+'회</p>'+
   '<div>지렁이 × '+s.worms+button('bait0','5마일 구매',s.miles<5)+'</div>'+
   (['axe','can'] as const).map((tool,i)=>'<div>'+(i?'물뿌리개':'도끼')+button(tool+'0',s[tool]?'보유 중':prices[tool]+'마일 구매',s[tool]||s.miles<prices[tool])+'</div>').join('')+
   crops.map((c,i)=>'<div>'+c+' × '+s.stock[i]+button('sell'+i,'판매 +'+prices.sale[i],!s.stock[i])+'</div>').join('')
 }
 function portPage(){
  const id=ctx.region(),item=stores[id],owned=s.badges.includes(id)
  const supplies=[item.wood?'목재 '+item.wood+'개':'',item.worms?'지렁이 '+item.worms+'마리':''].filter(Boolean).join(' · ')
  panel.classList.remove('radial')
  panel.innerHTML='<section><b>'+item.name+'</b>'+button('close','닫기')+'</section>'+
   '<div class="portTitle"><canvas width="600" height="600"></canvas><span>'+names[ids.indexOf(id)]+' 항구<br><strong>'+s.miles+' 마일</strong></span></div>'+
   '<article><div><span>'+item.gift+' 배지<br><small>이 섬 한정 · 한 번만 구매</small></span>'+button('gift',owned?'수집 완료':item.price+'마일 구매',owned||s.miles<item.price)+'</div>'+
   '<div><span>'+item.pack+'<br><small>'+supplies+'</small></span>'+button('supply',item.cost+'마일 구매',s.miles<item.cost)+'</div>'+
   '<div><span>'+crops[item.crop]+' 매입<br><small>보유 '+s.stock[item.crop]+'개 · 한 개씩 판매</small></span>'+button('sell','+'+item.offer+'마일 판매',!s.stock[item.crop])+'</div></article>'+
   '<small>항구 배지 '+s.badges.length+' / '+ids.length+' · 목재 '+s.wood+'개 · 지렁이 '+s.worms+'마리</small>'+
   (temporary?'<p>이번 접속 동안만 저장돼요</p>':'')
  panel.querySelector<HTMLElement>('.portTitle')!.style.background='#'+colors[id].toString(16).padStart(6,'0')
  drawCrest(panel.querySelector('canvas')!.getContext('2d')!,id)
 }
 function show(tab=-1){
  if(tab===4){
   if(!atPort()){panel.close();return}
   ctx.reset();page=4;portPage()
   if(!panel.open)panel.showModal()
   return
  }
  if(tab===3&&!atShop()){
   panel.close();move(shop.x,shop.z,0,()=>show(3));return
  }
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
  if(page===4){
   if(!atPort()){panel.close();return}
   if((code==='gift'||code==='supply'||code==='sell')&&trade(s,ctx.region(),code))save()
   portPage();return
  }
  if(code==='tab3'&&atPort()){show(4);return}
  if(code==='fish'||code==='satchel'){panel.close();el(code).click();return}
  if(!ctx.onHome()){panel.close();ctx.notice('농사와 공사는 꾸익 섬에서 할 수 있어!');return}
  if(code==='yard'){panel.close();yard.show();return}
  if(code==='bench'){show(bench);return}
  if(code.startsWith('craft-')){
   if(page!==bench)return
   const plan=recipes.find(r=>'craft-'+r.id===code)
   if(!plan)return
   const feedback=panel.querySelector<HTMLElement>('[role="status"]')!
   if(ctx.profile?.locked()){
    feedback.textContent='저장 상태를 먼저 확인해 줘.'
    return
   }
   if(craft(s,plan.id)){
    save()
    if(ctx.profile)void ctx.profile.flush()
    show(bench)
    panel.querySelector<HTMLElement>('[role="status"]')!.textContent=plan.name+' 완성! 가방에서 장착해 봐.'
   }else show(bench)
   return
  }
  const i=Number(code.slice(-1)),type=code.slice(0,-1)
  if(type==='tab'){show(i);return}
  if(type==='seed'){seed=i;show(0);return}
  if(type==='visit'){
   panel.close()
   if(i)move((i===1?-4:4)*span,-4*span,4.91)
   else move(site.x,site.z,6.4)
   return
  }
  act({type:type as Action['type'],i,crop:seed})
 }
 panel.onclose=ctx.reset
 if(!ctx.profile)window.addEventListener('storage',e=>{if(e.key===key){s=load();yard.refresh();if(panel.open)show(page)}})
 function tick(t:number){
  // A delayed reply may land between slow frames. Publish pose zero first.
  if(job&&start===undefined)start=t
  const dt=t-(start??t)
  if(job&&dt>=farmDuration){
   el('game').classList.remove('working')
   ctx.notice(job==='chop'?'목재 3개 · +30마일':job==='harvest'?'수확 완료 · +20마일':job==='water'?'물 주기 완료! 자라는 동안 산책할까?':'완료! T로 도구를 열어 봐.')
   job=''
  }
  const plots=visiblePlots(t)
  if(panel.open&&(page===0||page===1)&&(lastSecond!==Math.floor(Date.now()/1000)||page===0&&fieldKey!==JSON.stringify(plots))){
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
  const visual=plots===s.plots?s:{...s,plots}
  draw(visual,t,job,index,dt,farmTime())
  return {action:job==='upgrade'?'build':job,plot:farmAction(job)?index:undefined,dt}
 }
 function quick(tool:Tool):{label:string,run:()=>void}|undefined{
  const enabled=()=>ctx.onHome()&&!working()&&!panel.open&&!yard.open()
  if(!enabled())return
  const suggestion=fieldShortcut(tool,s,ctx.player().position,plotCenters,seed,farmTime(),Date.now())
  if(!suggestion)return
  return {label:suggestion.label,run:()=>{
   if(!enabled())return
   if('tab' in suggestion)show(suggestion.tab)
   else act(suggestion.action)
  }}
 }
 function nearby(){
  if(atPort())return {label:stores[ctx.region()].name,run:()=>show(4)}
  if(!ctx.onHome())return
  if(atShop())return {label:'마일 상점',run:()=>show(3)}
  for(const [i,x] of [-4*span,4*span,site.x].entries()){
   const z=i===2?site.z:-4*span
   if((i!==2||s.built)&&distance(x,z+4.45)<2.65)
    return {label:(owners[i]??'공동 별채')+' 들어가기',run:()=>ctx.enter(i,s.levels[i]??0)}
   if(i===2&&!s.built&&distance(x,z+4.45)<3)return {label:'별채 짓기',run:()=>show(2)}
  }
  const bed=plotCenters.map(([x,z],i)=>({i,d:distance(x,z)})).sort((a,b)=>a.d-b.d)[0]!
  if(bed.d<2.55){
   const i=bed.i,p=visiblePlots(ctx.now())[i]!,n=stage(p,farmTime())
   const use=(label:string,type:Action['type'])=>({label,run:()=>act({type,i,crop:seed})})
   if(n<0)return p.dug?use(crops[seed]+' 심기','plant'):use('삽질','dig')
   if(n===0)return s.can?use('물 주기','water'):{label:'물뿌리개 사러 가기',run:()=>show(3)}
   if(n===3)return use(crops[p.crop]+' 수확','harvest')
   return {label:'텃밭 살피기',run:()=>show(0)}
  }
  const {x,z}=yardCell(ctx.active(),4,1.5)
  if(Math.abs(ctx.player().position.x-x)<8.2&&Math.abs(ctx.player().position.z-z)<4.1)return {label:'마당 꾸미기',run:yard.show}
  const tree=nearest()
  if(tree&&tree.d<3.55)return s.axe?{label:'나무 베기',run:()=>act({type:'chop',i:tree.i})}:{label:'도끼 사러 가기',run:()=>show(3)}
 }
 const blocked=(x:number,z:number)=>book.blocked(x,z)||(s.built&&Math.abs(x-site.x)<4.2&&Math.abs(z-site.z)<3.5)||(Math.abs(x-shop.x)<2.65&&Math.abs(z-shop.z+2.6)<1.52)
 return {yard,book,yardButton,save,quest,quick,spend,observe,peerAge,state:()=>s,nearby,show,tick,inventory,award,working,blocked,open:()=>panel.open}
}
