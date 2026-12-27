import {islandNow} from '../island-time.ts'
import {seatNames} from './island-storage.ts'
import * as T from 'three'
import {recipes,canChange,checkPosition,type Placement} from '../world/yard.ts'
import type {Settlement} from '../world/settlement.ts'
import type {YardBook} from './yard-book.ts'
import {frameYard,yardView,type Draft} from './yard-view.ts'
import {propPhoto} from './prop-photo.ts'
import {brazierSlot,burning,changeFire} from '../world/hearth.ts'
type Options={
 home:T.Scene,book:YardBook,active:()=>number,stock:()=>Settlement,
 people:()=>readonly {x:number,z:number}[],reset:()=>void,save:()=>boolean,visit:()=>void
}
const preferred=[[2,1],[1,1],[3,0],[5,0],[7,1],[6,2],[7,2],[5,3],[6,1],[2,3]] as const
export function yardEditor(ctx:Options){
 const {book}=ctx,view=yardView(ctx.home,book)
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,120)
 const focus=new T.Vector3()
 const panel=document.createElement('dialog')
 panel.id='yardEditor'
 panel.setAttribute('aria-labelledby','yardName')
 panel.innerHTML='<div class="yardTop"><div><span id="yardName"></span><span id="yardBudget"></span></div>'+
  '<button id="yardHoliday" style="background:#9d3742;color:#fff4cf">성탄 상점</button><button id="yardVisit">마당으로 걷기</button><button id="yardClose" aria-label="꾸미기 닫기">×</button></div>'+
  '<div class="yardGrid" role="group" aria-label="놓을 위치"></div>'+
  '<div class="yardDock"><div class="yardLine"><strong></strong><output aria-live="polite"></output></div>'+
  '<div class="yardTray"></div><div class="yardControls"><button id="yardReturn">가방에 담기</button>'+
  '<button id="yardTurn">↻ 돌리기</button><button id="yardPlace">놓기</button></div></div>'
 document.body.append(panel)
 const el=(s:string)=>panel.querySelector<HTMLElement>(s)!
 const button=(s:string)=>panel.querySelector<HTMLButtonElement>(s)!
 const grid=el('.yardGrid'),tray=el('.yardTray'),top=el('.yardTop'),dock=el('.yardDock')
 const put=button('#yardPlace'),take=button('#yardReturn')
 const fire=document.createElement('button')
 fire.id='yardFire';fire.type='button';fire.hidden=true
 el('.yardControls').append(fire)
 let lit=false,secondsLeft=0
 let owner=0,index=0,cell:Placement=[2,1,0],draft:Draft|undefined
 const yard=()=>book.get(owner)
 const at=(c:number,r:number)=>yard().findIndex(v=>Array.isArray(v)&&v[0]===c&&v[1]===r)
 const controls=recipes.map(({name,kind},i)=>{
  const b=document.createElement('button')
  b.dataset.slot=String(i)
  b.innerHTML=propPhoto(kind)+'<span>'+name+'</span><small></small>'
  b.onclick=()=>select(i)
  tray.append(b)
  return b
 })
 const tiles=Array.from({length:36},(_,n)=>{
  const c=n%9,r=Math.floor(n/9)
  const b=document.createElement('button')
  b.dataset.cell=c+'-'+r
  if(c===4)b.className='lane'
  b.onclick=()=>{
   const found=at(c,r)
   if(found!==-1&&found!==index){select(found);return}
   cell=[c,r,cell[2]]
   update()
  }
  grid.append(b)
  return b
 })
 function reframe(){
  if(!panel.open)return
  const frame=frameYard(camera,owner,panel.clientWidth,panel.clientHeight,
   top.getBoundingClientRect().bottom+6,dock.getBoundingClientRect().top-6)
  focus.set(camera.position.x,0,camera.position.z-29)
  for(const [k,v] of Object.entries(frame))grid.style.setProperty(k,v+'px')
 }
 const observer=new ResizeObserver(reframe)
 for(const node of [top,panel,dock])observer.observe(node)
 function fireLabel(seconds:number){
  secondsLeft=seconds
  fire.textContent=seconds>0?'불 끄기 · '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'불 피우기'
 }
 fire.onclick=e=>{
  if(fire.hidden||index!==brazierSlot||e.detail>1)return
  if(!book.canTend(owner)){update('저장 상태를 확인한 뒤 다시 열어 줘.');return}
  const result=changeFire(ctx.stock(),yard(),book.fire(owner),!lit,islandNow())
  if(result.error){update(result.error);return}
  book.setFire(owner,result.until)
  update(ctx.save()?(result.until?'목재 1개로 불쏘시개를 만들어 불을 피웠어!':'불을 껐어.'):'이번 접속 동안만 유지돼.')
 }
 function update(message=''){
  const items=yard(),slot=items[index],stock=ctx.stock(),recipe=recipes[index]!
  const same=Array.isArray(slot)&&slot.every((v,i)=>cell[i]===v)
  const cost=slot===null?[recipe.wood?'목재 '+recipe.wood:'',recipe.miles+'마일'].filter(Boolean).join(' + '):''
  const invalid=canChange(items,stock,index,cell)||checkPosition(owner,cell,ctx.people())
  const occupied=at(cell[0],cell[1])
  draft=!same&&cell[0]!==4&&(occupied<0||occupied===index)?{owner,index,cell}:undefined
  el('#yardName').textContent=seatNames()[owner]+'의 마당'
  el('#yardBudget').textContent='목재 '+stock.wood+'  ·  '+stock.miles+'마일'
  el('strong').textContent=recipe.name+(cost?' · '+cost:'')
  el('output').textContent=message||invalid||(same?'다른 칸을 눌러 옮겨 봐.':'빈칸을 눌러 자리를 골라 줘.')
  el('output').classList.toggle('warn',!!invalid&&!same)
  put.textContent=same?'배치 완료':slot===null?(index>=10?'사서 놓기':'만들어 놓기'):slot==='bag'?'여기에 놓기':'이대로 옮기기'
  put.disabled=!!invalid||same
  put.hidden=index===brazierSlot&&same
  fire.hidden=!put.hidden
  if(!fire.hidden){
   const now=islandNow(),until=book.fire(owner)
   lit=burning(until,now)
   fire.disabled=!lit&&stock.wood<1
   fireLabel(lit?Math.ceil((until-now)/1000):0)
   fire.style.background=fire.disabled?'':lit?'#325568':'#a3421b'
   fire.style.color=fire.disabled?'':'#fff9e9'
   if(!message)el('output').textContent=lit?'가방에 담으면 불이 꺼져.':
    fire.disabled?'나무를 베어 목재 1개를 모아 줘.':'목재 1개로 불쏘시개를 만들면 10분간 타올라.'
  }
  take.disabled=!Array.isArray(slot)
  button('#yardHoliday').textContent=index<10?'성탄 상점':'내 소품'
  controls.forEach((b,i)=>{
   b.hidden=(i<10)!==(index<10)
   b.setAttribute('aria-pressed',String(index===i))
   const state=items[i]===null?(i>=10?recipes[i]!.miles+'마일':'제작'):items[i]==='bag'?'가방':'마당'
   b.dataset.state=state
   b.querySelector('small')!.textContent=state
  })
  tiles.forEach((b,n)=>{
   const c=n%9,r=Math.floor(n/9),placed=at(c,r)
   b.setAttribute('aria-label',c===4?'현관 길':(c+1)+'열 '+(r+1)+'행 '+(placed<0?'빈칸':recipes[placed]!.name))
   b.classList.toggle('filled',placed>=0)
   b.classList.toggle('picked',cell[0]===c&&cell[1]===r)
   b.classList.toggle('invalid',!!invalid&&!same)
  })
 }
 function select(i:number){
  index=i
  const slot=yard()[i]
  if(Array.isArray(slot))cell=[...slot]
  else{
   const [x,z]=preferred[i%preferred.length]!
   const choices:[number,number][]=[[x,z],...tiles.map((_,n):[number,number]=>[n%9,Math.floor(n/9)])]
   const free=choices.find(([c,r])=>c!==4&&at(c,r)<0&&!checkPosition(owner,[c,r,0],ctx.people()))
   cell=free?[free[0],free[1],0]:[x,z,0]
  }
  update()
 }
 function commit(destination:Placement|'bag'){
  const reason=book.edit(owner,ctx.stock(),index,destination,ctx.people())
  if(reason){update(reason);return}
  if(index===brazierSlot&&destination==='bag')book.setFire(owner,0)
  const saved=ctx.save()
  const action=destination==='bag'?'가방에 챙겼어.':index===brazierSlot?'':'마당에 놓았어!'
  update(saved?action:'저장할 수 없어 이번 접속만 유지돼.')
  if(destination==='bag')draft=undefined
 }
 function show(){
  ctx.reset()
  owner=ctx.active()
  const first=yard().indexOf('bag')
  select(first<0?0:first)
  if(!panel.open)panel.showModal()
  reframe()
 }
 const close=()=>{panel.close();draft=undefined;ctx.reset()}
 const turn=()=>{cell=[cell[0],cell[1],(cell[2]+1)%4];update()}
 button('#yardClose').onclick=close
 button('#yardVisit').onclick=()=>{close();ctx.visit()}
 button('#yardHoliday').onclick=()=>select(index<10?10:0)
 button('#yardTurn').onclick=turn
 put.onclick=()=>commit(cell)
 take.onclick=()=>commit('bag')
 panel.oncancel=e=>{e.preventDefault();close()}
 panel.onkeydown=e=>{
  e.stopPropagation()
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
  if(e.key.startsWith('Arrow')){
   e.preventDefault()
   cell=[T.MathUtils.clamp(cell[0]+Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),0,8),
    T.MathUtils.clamp(cell[1]+Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'),0,3),cell[2]]
   update()
  }else if(!e.repeat){
   if(e.code==='KeyR')turn()
   if(e.code==='Escape'||e.code==='KeyB'){e.preventDefault();close()}
   if(e.code==='Space'&&grid.contains(e.target as Node)){e.preventDefault();put.click()}
  }
 }
 function draw(t:number){
  view.draw(t,panel.open?draft:undefined)
  if(panel.open&&!fire.hidden&&lit){
   const left=Math.ceil((book.fire(owner)-islandNow())/1000)
   if(left<=0)update('장작이 다 탔어. 목재 1개로 다시 피울 수 있어.')
   else if(left!==secondsLeft)fireLabel(left)
  }
  return panel.open?camera:undefined
 }
 return {show,draw,focus,open:()=>panel.open,refresh:()=>{if(panel.open)select(index)}}
}
