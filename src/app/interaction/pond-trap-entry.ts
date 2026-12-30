import * as T from 'three'
import {islandStorage} from '../../render/online/island-storage.ts'
import {pondTrapModel} from '../../render/fishing/pond-trap-view.ts'
import {emptyPondTraps,proposePondTrap,trapView,commonPond,trapCost,type PondTrapState,type TrapActor,type TrapProfile} from '../../world/fishing/pond-trap.ts'
import {nearPond} from '../../world/fishing/pond-trap-site.ts'
import {basins} from '../../world/land/basins.ts'
import type {Region} from '../../world/land/terrain.ts'
import type {Journal} from '../../world/fishing/catalog/fishing.ts'
type Pending={owner:string,before:TrapProfile,after:TrapProfile,next:PondTrapState}
type Envelope={state:PondTrapState,pending?:Pending}
type Options={home:T.Scene,local:boolean,seat:()=>number,purse:()=>{miles:number},book:()=>Journal,savePurse:()=>boolean,saveBook:()=>boolean,notice:(s:string)=>void,reset:()=>void}
const key='kkuik.pond-trap.preview.v1'
const equal=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b)
export function pondTrapEntry({home,local,seat,purse,book,savePurse,saveBook,notice,reset}:Options){
 // An explicit localhost guest namespace only. Never an existing user save,
 // online profile or newly separated world. DKRC is an internal test key.
 const enabled=local&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('hillHamlet')==='4'
 if(!enabled)return {open:()=>false,nearby:(_region:Region,_p:T.Vector3,_available:boolean)=>undefined,tick:(_region:Region,_t:number,_visible:boolean)=>{}}
 const site=commonPond('dkrc'),basin=basins.find(b=>b.id==='home'&&!b.shallow)!
 const actor=():TrapActor=>({world:'dkrc',account:'local-seat-'+seat()})
 let envelope:Envelope={state:emptyPondTraps('dkrc')},blocked=false
 if(enabled)try{envelope=JSON.parse(islandStorage.getItem(key)??JSON.stringify(envelope))}catch{blocked=true}
 const panel=document.createElement('dialog');panel.id='pondTrapPilot'
 if(enabled){panel.innerHTML='<style>#pondTrapPilot{max-width:92vw;width:340px;border:3px solid #fffbea;border-radius:18px;background:#fff4d8;color:#354e45;padding:18px}#pondTrapPilot button{display:block;width:100%;margin:8px 0;padding:10px;border-radius:12px}#pondTrapPilot p{line-height:1.6;white-space:pre-line}</style><h2>연못 마법 통발</h2><p data-status></p><button data-buy>구매 · '+trapCost+'마일</button><button data-place>연못에 설치</button><button data-retrieve>통발 수거하기</button><button data-close>닫기</button>';document.body.append(panel)}
 const positions=new T.Group();positions.name='local-pond-traps';positions.scale.set(1/home.scale.x,1/home.scale.y,1/home.scale.z);home.add(positions)
 const models=site.slots.map(s=>{const anchor=new T.Group();anchor.position.set(s.x,basin.y,s.z);positions.add(anchor);const model=pondTrapModel(anchor);model.root.visible=false;return model})
 let lastPose:{region:string,x:number,z:number}|undefined
 const snapshot=():TrapProfile=>({miles:purse().miles,fish:structuredClone(book())})
 function setProfile(next:TrapProfile){
  const current=snapshot()
  if(current.miles!==next.miles){purse().miles=next.miles;if(!savePurse())throw Error('purse save')}
  if(!equal(current.fish,next.fish)){const journal=book();for(const name of Object.keys(journal))delete journal[name];Object.assign(journal,structuredClone(next.fish));if(!saveBook())throw Error('fish save')}
 }
 function persist(next:Envelope){islandStorage.setItem(key,JSON.stringify(next));envelope=next}
 // Complete a write-ahead marker after interrupted local save only when
 // each actual persisted field still equals before or after. Otherwise
 // refuse to overwrite unrelated changes or credit a second catch.
 function recover(){
  const p=envelope.pending;if(!p)return true
  if(p.owner!==actor().account)return false
  const current=snapshot()
  if(![p.before.miles,p.after.miles].includes(current.miles)||(!equal(current.fish,p.before.fish)&&!equal(current.fish,p.after.fish)))return false
  try{setProfile(p.after);persist({state:p.next});return true}catch{return false}
 }
 function refresh(){
  if(!enabled)return
  try{const raw=islandStorage.getItem(key);if(raw)envelope=JSON.parse(raw)}catch{blocked=true}
  if(!blocked&&!recover())blocked=true
  if(!trapView(envelope.state,actor(),Date.now()))blocked=true
 }
 function view(){return blocked?null:trapView(envelope.state,actor(),Date.now())}
 function drawPanel(){
  if(!panel.open)return
  const v=view(),status=panel.querySelector<HTMLElement>('[data-status]')!
  status.textContent=v?'보유 '+purse().miles+'마일 · 통발 '+v.stock+'개\n'+(v.active?'포획 '+v.active.count+'/3 · '+(v.active.filled?'가득 참':Math.ceil(v.active.nextIn/60000)+'분 뒤 추가 포획'):'한 개를 설치하면 5분마다 일반 물고기 1마리'):'저장 상태 확인이 필요합니다. 기존 기록은 변경하지 않았어요.'
  for(const [selector,disabled] of [['[data-buy]',!v||v.stock>=3||purse().miles<trapCost],['[data-place]',!v||!v.stock||!!v.active],['[data-retrieve]',!v?.active?.count]] as const)panel.querySelector<HTMLButtonElement>(selector)!.disabled=disabled
 }
 function act(op:'buy'|'place'|'retrieve'){
  refresh();const v=view();if(!v||!lastPose||!nearPond(site,lastPose))return
  const before=snapshot(),sequence=v.nextSequence
  const c=op==='buy'?{op,sequence}:op==='place'?{op,sequence,site:site.id}:{op,sequence,trapId:v.active?.id??''}
  const result=proposePondTrap(envelope.state,actor(),c,before,{now:Date.now(),serverSeed:crypto.getRandomValues(new Uint32Array(1))[0]!,pose:lastPose,personal:[]})
  if(!result.ok){notice(result.error==='pond-full'?'공용 연못에 빈자리가 없어요.':result.error==='waiting'?'아직 물고기가 없어요.':'지금은 통발을 사용할 수 없어요.');drawPanel();return}
  try{
   persist({...envelope,pending:{owner:actor().account,before,after:result.profile,next:result.state}})
   setProfile(result.profile);persist({state:result.state})
   const caught=result.receipt.fish
   notice(caught?caught.map(f=>f.name).join(', ')+' · 수거했어요! 통발은 소모됩니다.':op==='place'?'통발 설치 완료!':'통발 구매 완료!')
  }catch{blocked=true;notice('통발 저장이 중단됐어요. 다시 접속하면 복구를 확인합니다.')}
  drawPanel()
 }
 if(enabled){
  for(const op of ['buy','place','retrieve'] as const)panel.querySelector<HTMLButtonElement>('[data-'+op+']')!.onclick=()=>act(op)
  panel.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>panel.close()
 }
 let refreshed=-1
 return {open:()=>panel.open,
 nearby(region:Region,p:T.Vector3,available:boolean){
  lastPose={region,x:p.x,z:p.z}
  if(!enabled||!available||!nearPond(site,lastPose))return
  return {label:'연못 통발 관리하기',run:()=>{refresh();reset();panel.showModal();drawPanel()}}
 },
 tick(region:Region,t:number,visible:boolean){
  if(!enabled)return
  if(t-refreshed>1){refresh();drawPanel();refreshed=t}
  positions.visible=region==='home'&&visible
  for(const [i,m] of models.entries()){
   const owner=Object.keys(envelope?.state?.seats??{}).find(account=>{
    const a=envelope.state.seats[account]?.active;return a?.site===site.id&&a.slot===i
   })
   const v=owner?trapView(envelope.state,{world:'dkrc',account:owner},Date.now()):null
   m.root.visible=!!v?.active&&!blocked;if(m.root.visible)m.update(t,v!.active!.count)
  }
 }}
}