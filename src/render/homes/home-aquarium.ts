import type * as T from 'three'
import type {Profile} from '../online/profile.ts'
import type {Pose} from '../../world/talk/pair.ts'
import {fish,type Journal} from '../../world/fishing/catalog/fishing.ts'
import {tankCapacity,transferTank,validTank,validTankFor} from '../../world/homes/home-tank.ts'
import {mainHomes,atHomeDoor} from '../../world/homes/main-homes.ts'
import {otherHousehold} from '../../world/homes/house-lots.ts'
import {worldNames} from '../online/island-storage.ts'
import {homeTankView} from './home-tank-view.ts'
const style=`#homeAquarium{width:min(430px,95vw);border:0;border-radius:28px;background:#fffaea;color:#5f4636;padding:20px;max-height:90dvh;overflow:auto;box-shadow:0 5px #d8c096,0 24px 60px #12302e66}
#homeAquarium::backdrop{background:#281d1655}#homeAquarium header,#homeAquarium section{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between}
#homeAquarium h2{margin:0;font-size:20px;color:#1f7d69}#homeAquarium h3{font-size:15px;margin:15px 0 6px}#homeAquarium p{font-size:13px;line-height:1.5;margin:8px 0}
#homeAquarium button,#homeAquarium select{min-height:44px;max-width:100%;border:none;border-radius:13px;background:#e5edda;color:#285a44;font:inherit;font-weight:700;padding:8px 12px}#homeAquarium button:disabled{opacity:.6}#homeAquarium .stock{margin:8px 0;padding:8px;background:#fffdf4;border-radius:14px}#homeAquarium .stock span{flex:1}#homeAquarium [role=status]{min-height:1.5em;color:#34654a}
#roomControls{flex-wrap:wrap;max-width:92vw} #roomControls [data-home-tank]{min-height:44px;white-space:nowrap} #roomControls [data-home-tank][hidden]{display:none}
`
export type LocalTankLink={tank:()=>string[],book:()=>Journal,transfer:(action:'deposit'|'retrieve',name:string)=>boolean}
type Host={local?:()=>LocalTankLink|undefined,profile:Profile|null,role:()=>number,peer?:(role:number)=>Pose|null|undefined,reset:()=>void}
export function tankSnapshot(profile:Profile|null){const tank=profile?.state.homeTank??[];return profile?.ready()&&!profile.locked()&&validTankFor(tank,profile.state.fish)?tank:undefined}
export function aquariumInfo(owner:number,viewer:number,profile:Profile|null,peer?:Pose|null){
 if(owner===viewer){const tank=owner>=0&&owner<5&&Number.isInteger(owner)&&profile?.state.role===owner%2?tankSnapshot(profile):undefined;return {tank,editable:tank!==undefined}}
 return {tank:peer?.role===owner&&validTank(peer.homeTank)?peer.homeTank:undefined,editable:false}
}
export function otherHouseAquarium(role:number,x:number,z:number){
 return mainHomes.find(h=>otherHousehold(h.role,role)&&worldNames[h.role]&&atHomeDoor(h.role,x,z))?.role
}
export function personalAquariums(ctx:Host){
 const panel=document.createElement('dialog');panel.id='homeAquarium';panel.setAttribute('aria-labelledby','homeTankTitle');panel.innerHTML='<style>'+style+'</style><header><h2 id="homeTankTitle"></h2><button type="button" data-close>닫기</button></header><div data-content></div><p role="status"></p>';document.body.append(panel)
 panel.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>panel.close()
 const button=document.createElement('button');button.type='button';button.dataset.homeTank='';button.hidden=true
 let timer:number|undefined,selected=-1,shown='',roomOwner=-1,visual:ReturnType<typeof homeTankView>|undefined
 const info=(owner:number)=>{const local=!ctx.profile&&owner===ctx.role()?ctx.local?.():undefined;if(local)return {tank:local.tank(),editable:true};return aquariumInfo(owner,ctx.role(),ctx.profile,ctx.peer?.(owner))}
 const caption=(owner:number)=>((worldNames[owner]??'친구')+'의 수조')
 const status=panel.querySelector<HTMLElement>('[role=status]')!
 panel.onclose=()=>window.clearInterval(timer)
 function change(action:'deposit'|'retrieve',name:string){
  if(!panel.open)return
  const local=!ctx.profile&&selected===ctx.role()?ctx.local?.():undefined
  if(local){status.textContent=local.transfer(action,name)?(action==='deposit'?'내 수조로 옮겼어요.':'가방으로 돌려보냈어요.'):'소유량 또는 저장 상태를 확인해 주세요.';paint();return}
  if(!info(selected).editable||!ctx.profile||!transferTank(ctx.profile.state,action,name)){status.textContent='소유자·보유량·저장 상태를 확인해 주세요.';paint();return}
  const saved=ctx.profile.change();status.textContent=saved?(action==='deposit'?'내 수조로 옮겼어요.':'가방으로 돌려보냈어요.'):'이번 변경은 저장 확인이 필요해요.';paint()
 }
 function paint(){
  const {tank,editable}=info(selected),book=editable?(ctx.profile?.state.fish??ctx.local?.()?.book()):undefined
  const key=JSON.stringify([selected,tank,editable,book?Object.entries(book).map(([name,e])=>[name,e.count]):null]);if(key===shown)return;shown=key
  panel.querySelector('#homeTankTitle')!.textContent=caption(selected)
  const content=panel.querySelector<HTMLElement>('[data-content]')!;content.replaceChildren()
  const para=document.createElement('p');para.textContent=tank===undefined?'소유자의 저장된 수조 정보를 지금 확인할 수 없어요. 접속 후 다시 봐 주세요.':(editable?'내 가방과 수조 사이에서만 이동해요. 공용 수족관 기증과는 달라요.':'관람 전용 · 물고기는 소유자만 옮길 수 있어요.')+' ('+tank.length+'/'+tankCapacity+')';content.append(para)
  if(tank===undefined)return
  const heading=document.createElement('h3');heading.textContent='수조에 있는 물고기';content.append(heading)
  if(!tank.length){const p=document.createElement('p');p.textContent='아직 물고기가 없어요.';content.append(p)}
  for(const name of new Set(tank)){const row=document.createElement('section');row.className='stock';const label=document.createElement('span');label.textContent=name+' · '+tank.filter(n=>n===name).length+'마리';row.append(label)
   if(editable){const b=document.createElement('button');b.type='button';b.textContent='1마리 회수';b.onclick=()=>{if(content.contains(b))change('retrieve',name)};row.append(b)}content.append(row)}
  if(book){const h=document.createElement('h3');h.textContent='가방에서 옮기기';content.append(h);const select=document.createElement('select');select.setAttribute('aria-label','수조에 넣을 물고기');select.add(new Option('물고기 선택',''))
   for(const f of fish){const count=book[f.name]?.count??0;if(count)select.add(new Option(f.name+' · '+count+'마리',f.name))}
   const add=document.createElement('button');add.type='button';add.textContent='1마리 넣기';add.disabled=true;select.onchange=()=>add.disabled=!select.value||tank.length>=tankCapacity;add.onclick=()=>{if(content.contains(add))change('deposit',select.value)};content.append(select,add)}
 }
 function show(owner:number){ctx.reset();selected=owner;shown='';status.textContent='';paint();if(!panel.open){panel.showModal();window.clearInterval(timer);timer=window.setInterval(paint,500)}}
 button.onclick=()=>{if(roomOwner>=0)show(roomOwner)}
 return {button,show,nearby(x:number,z:number){const owner=otherHouseAquarium(ctx.role(),x,z);return owner===undefined?undefined:{label:caption(owner)+' 관람',run:()=>show(owner)}},open:()=>panel.open,attach(scene:T.Scene,depth:number,owner:number){roomOwner=owner;button.hidden=false;button.textContent=owner===ctx.role()?'내 수조':'수조 관람';visual??=homeTankView();visual.attach(scene,depth);visual.set(info(owner).tank)},
  detach(){roomOwner=-1;button.hidden=true;visual?.detach();panel.close()},tick(t:number){if(roomOwner>=0&&visual){visual.set(info(roomOwner).tank);visual.tick(t)}}}
}
