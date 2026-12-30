import {insects} from '../world/nature/insects.ts'
import {decorShop} from '../world/plaza/village-decor.ts'
import {upgradeCost} from '../world/land/settlement.ts'
import {toWorld} from '../world/homestead/isle-frame.ts'
type Decor=[string]|[string,number,number,number]
type Action=(string|number)[]
type Plant={id:string,name:string}
type View={revision:number,estateRevision:number,seat:number,job:null|{finishedAt:number},plants:(Plant&{stage:string,watered:boolean})[],seeds:Plant[],
 state:{fish:Record<string,{count:number}>,homeTank?:string[],home:{levels:number[],miles:number,wood:number,decor?:Decor[],insects?:{counts:number[],donated:number[]}}}}
export type LifeRequest={op:'life-read'}|{op:'life',revision:number,estateRevision:number,action:Action}
const labels:Record<string,string>={seed:'씨앗',sprout:'새싹',mature:'다 자람',flower:'개화'}
export async function lifePanel(hud:HTMLElement,request:(body:LifeRequest)=>Promise<unknown>){
 const read=async()=>await request({op:'life-read'}) as View
 let snapshot=await read(),pending=false
 const panel=document.createElement('dialog'),open=document.createElement('button'),status=document.createElement('output')
 const rows=document.createElement('div'),close=document.createElement('button')
 panel.setAttribute('aria-label','내 생활공방')
 panel.style.cssText='width:min(420px,85vw);max-height:77dvh;overflow:auto;background:#fff8e8;color:#543d2c;border:3px solid #be965e;border-radius:20px;padding:15px'
 open.style.cssText='position:absolute;left:12px;top:32%;z-index:5;pointer-events:auto'
 open.textContent='내 생활공방';close.textContent='공방 닫기'
 close.onclick=()=>panel.close()
 panel.append(close,status,rows);hud.append(open,panel)
 async function update(action?:Action){
  if(pending)return
  pending=true;rows.inert=true;status.textContent=' 확인 중…'
  try{
   const {revision,estateRevision}=snapshot
   if(action)await request({op:'life',revision,estateRevision,action})
   snapshot=await read()
   draw()
  }catch{
   rows.replaceChildren()
   status.textContent=' 저장 상태를 확인하려면 공방을 다시 열어 주세요.'
  }finally{rows.inert=false;pending=false}
 }
 open.onclick=()=>{panel.showModal();void update()}
 function draw(){
  const {state,seat,job,plants,seeds}=snapshot,h=state.home
  rows.replaceChildren()
  status.textContent=' 잔액 '+h.miles+'마일 · 나무 '+h.wood+'개'
  function line(text:string){
   const el=document.createElement('p');el.textContent=text;rows.append(el)
  }
  function button(title:string,...action:Action){
   const el=document.createElement('button');el.textContent=title
   el.style.cssText='padding:10px;margin:3px;border-radius:14px;min-height:44px;background:#285f54;color:white;border:none'
   el.onclick=()=>{void update(action)};rows.append(el)
  }
  const level=h.levels[seat]!
  line('내 집 · '+level+'단계')
  if(job){
   line('증축 중 · '+new Date(job.finishedAt).toLocaleString('ko-KR')+' 완공 예정')
   button('완공 확인','finish')
  }else if(level<3){
   const price=upgradeCost(level)
   button('증축 · '+price.miles+'마일과 나무 '+price.wood+'개','upgrade')
  }
  line('내 마당')
  for(const offer of decorShop)if(['bench','bloom','light','fir'].includes(offer.kind))
   button(offer.name+' 구매 · '+offer.price+'마일','buy',offer.kind)
  for(const [i,item] of (h.decor??[]).entries()){
   if(!['bench','bloom','light','fir'].includes(item[0]))continue
   const name=decorShop.find(d=>d.kind===item[0])!.name
   if(item.length===1)button(name+' 빈자리 배치','place',i)
   else{
    const p=toWorld(item[1],item[2])
    line(name+' · '+p.x+', '+p.z+' · '+item[3]*90+'°')
    button(name+' 회전','rotate',i);button(name+' 회수','bag',i)
   }
  }
  line('개인 수조 · '+(state.homeTank?.length??0)+' / 8')
  for(const [name,entry] of Object.entries(state.fish))if(entry.count)button(name+' 넣기','deposit',name)
  for(const name of new Set(state.homeTank))button(name+' 꺼내기','retrieve',name)
  line('곤충 기증 · '+(h.insects?.donated.length??0)+'종')
  h.insects?.counts.forEach((count,i)=>{
   if(count&&!h.insects!.donated.includes(i))button(insects[i]!.name+' 기증','donate',i)
  })
  line('개인 정원')
  for(const seed of seeds)button(seed.name+' 심기','plant',seed.id)
  for(const p of plants){
   line(p.name+' · '+labels[p.stage]+(p.watered?' · 물 주기 완료':''))
   if(!p.watered&&['seed','sprout'].includes(p.stage))button(p.name+' 물 주기','water',p.id)
  }
 }
}
