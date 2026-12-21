import {ids,names,height,type Region} from '../world/terrain.ts'
import {harbor,rise,span} from '../world/harbor.ts'
import {peaks} from '../world/sky.ts'
import {samePlace,type Pose} from '../world/pair.ts'
import {ground} from '../world/journey.ts'
import {settle,gardenLane} from '../world/community.ts'
import {groves} from '../world/home.ts'
import {fields} from '../world/fields.ts'
import {stageCenter} from '../world/concert.ts'
import {meadows} from '../world/meadow.ts'
import {depthAt} from '../world/basins.ts'
import {exhibit} from '../world/waters.ts'
import {skylineSites} from '../world/skyline.ts'

type Point={x:number,z:number}
type Actor={position:Point,visible:boolean}
type Options={players:readonly {root:Actor}[],active:()=>number,region:()=>Region,seed:()=>number,
 peer?:()=>Pose|null|undefined,role?:number,others?:()=>readonly Pose[],reset:()=>void}
const title=(id:Region)=>names[ids.indexOf(id)]!
const namesOf=['윤꾸익','박꾸익','효선','혜린']
const inks=['#006481','#c3345c','#863eb0','#3c6d2b']
export function locatePartner(buddy:Actor,id:Region,seed:number,peer?:Options['peer']):{point?:Point,status:string}{
 if(!peer)return buddy.visible?{point:buddy.position,status:''}:{status:'꾸익 섬에서 기다리는 중'}
 const p=peer()
 if(!p)return {status:'접속을 기다리는 중'}
 if(p.zone==='room')return {status:'집 안에 있어요'}
 if(p.zone==='travel')return {status:'항해 중이에요'}
 if(samePlace(p,id,seed))return {point:p,status:''}
 const place=title(p.zone)+(p.zone===id?' · 다른 지형':'')
 return {status:place+' · '+(id==='home'?'왼쪽 위 이름을 눌러 따라가세요':'본섬으로 돌아가서 합류하세요')}
}

const palette={
 home:['#b0d979','#7abd73','#55a273'],sky:['#d6edaa','#a3dc9f','#8bcfa7'],
 deep:['#798bc6','#69b7bb','#72dbcb'],ice:['#d8f5fa','#9ed6eb','#fbffff'],
 lava:['#ae7770','#82596b','#ed9668'],moon:['#b6abc9','#8d80b4','#dad0dd'],
 amazon:['#8dcc88','#4baf80','#278873'],desert:['#f4d48a','#e9b167','#d79254'],
 squirrel:['#ebc165','#db914a','#c7753e']
} as const
function projection(id:Region){
 const scale=id==='home'?1.04:1.76
 const x=(v:number)=>180+v*scale,z=(v:number)=>(id==='home'?168:180)+v*scale
 return {x,z,scale}
}
function dot(c:CanvasRenderingContext2D,x:number,y:number,r:number,ink:string){
 c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
}
function paper(id:Region,seed:number){
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=720
 const c=sheet.getContext('2d')!,{x,z,scale}=projection(id)
 c.scale(2,2)
 const space=id==='moon'
 c.fillStyle=space?'#434364':id==='sky'?'#84c4e4':id==='deep'?'#295b83':'#58bbc3'
 c.fillRect(0,0,360,360)
 c.lineCap='round'
 for(let i=0;i<82;i++){
  const u=(i*177.6)%360,v=i*83%360
  c.strokeStyle='#ffffff50';c.lineWidth=1.4;c.beginPath();c.moveTo(u,v)
  c.quadraticCurveTo(u+3,v+3,u+6,v);c.quadraticCurveTo(u+9,v+3,u+12,v);c.stroke()
 }
 // Sample the same terrain seed used for walking. Cache this layer while the pins move.
 const tints=palette[id]
 for(let j=0;j<360;j++){
  const b=(j-z(0))/scale
  for(let i=0;i<360;i++){
   const a=(i-x(0))/scale
   const high=id==='sky'?ground(id,seed,a,b):height(id,a/span,b/span,seed)
   if(high===null||high<(space?-1.13:-.7)&&id!=='deep')continue
   if(id==='deep'&&Math.hypot(a,b)>11.6*span)continue
   const ink=depthAt(id,a,b)?'#4aaace':id==='sky'?tints[high>3.5*rise?0:high>2*rise?1:2]:
    high<-.37&&id!=='deep'&&!space?'#ffe1a0':
    high>2?tints[2]:high>.57?tints[1]:tints[0]
   c.fillStyle=ink;c.fillRect(i,j,1,1)
  }
 }
 function label(value:string,u:number,v:number){
  c.font='800 12px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle'
  c.lineWidth=4;c.strokeStyle='#fff9de';c.strokeText(value,u,v)
  c.fillStyle='#285856';c.fillText(value,u,v)
 }
 function path(points:readonly (readonly [number,number])[],ink:string,size:number){
  c.beginPath();c.lineWidth=size;c.strokeStyle=ink
  for(const [a,b] of points)c.lineTo(x(a),z(b))
  c.stroke()
 }
 if(id==='home'){
  for(const side of [-1,1])path(gardenLane(side),'#f4d997',4)
  for(const [u,v] of groves){
   const a=x(u*span),b=z(v*span)
   c.fillStyle='#925742';c.fillRect(a-1,b-2,2,7)
   dot(c,a,b-3,5,'#2e9060');dot(c,a-1,b-5,3,'#51af65')
  }
  label('수족관',x(exhibit.x)+12,z(exhibit.z)-6)
  for(const m of meadows){
   c.fillStyle='#996746';c.fillRect(x(m.x)-6,z(m.z)-4,12,8)
   for(const side of [-1,0,1])dot(c,x(m.x)+side*3,z(m.z),1.25,'#dbf284')
  }
  label('들판',x(0),z(meadows[0].z)+12)
  label('과수원',x(-59),z(0))
  c.fillStyle='#287758';c.fillRect(x(-32)-4,z(0)-5,9,10)
  dot(c,x(-32),z(0),2.5,'#ff7966')
  dot(c,x(stageCenter.x),z(stageCenter.z),3.5,'#b63263')
  label('공연장',x(stageCenter.x)-24,z(stageCenter.z)+2)
  for(const field of fields){
   const a=x(field.x),b=z(field.z)
   c.fillStyle='#fff3d4';c.fillRect(a-5,b-4,10,8)
   c.fillStyle='#925742';c.fillRect(a-4,b-3,8,6)
   for(const side of [-1,1])dot(c,a+1.7*side,b-1,1.65,'#bdf369')
  }
 }else{
  const spot=skylineSites[id]
  label('✦ '+spot.name,x(spot.x),z(spot.z))
 }
 if(id==='sky')for(const [a,b] of peaks){
  if(a===-1)continue
  const at=(t:number)=>[((a+1)*t-1)*span,((b+1)*t-1)*span] as const
  path([at(.42),at(.84)],'#e6a549',4)
  c.setLineDash([1,3]);path([at(.42),at(.84)],'#fff8cd',3);c.setLineDash([])
 }
 if(id==='home'||id==='amazon'){
  const mid=id==='home'?-11.5*span:0,w=(id==='home'?3.5:2.84)*span
  const bridge=[[mid-w,0],[mid+w,0]] as const
  path(bridge,'#a66b47',6);path(bridge,'#ffda8e',3)
 }
 for(const p of settle(id,seed).residents){
  const u=x(p.x),v=z(p.z-1.45)
  c.fillStyle='#fff3d4';c.fillRect(u-3,v-2,6,5)
  c.fillStyle=p.name==='효선'?'#f06caa':'#bc5940'
  c.beginPath();c.moveTo(u-4,v-1);c.lineTo(u,v-5);c.lineTo(u+4,v-1);c.fill()
 }
 const port=harbor(id,seed)
 path([[port.x,port.start],[port.x,port.end]],'#b76a42',5)
 path([[port.x,port.start],[port.x,port.end]],'#ffcb80',2)
 label('부두',x(port.x)+19,z(port.end)-7)
 label('N',334,19)
 c.fillStyle='#fff4bf';c.beginPath();c.moveTo(334,29);c.lineTo(341,47);c.lineTo(334,43);c.lineTo(327,47);c.fill()
 return sheet
}

export function isleMap(ctx:Options){
 const panel=document.createElement('dialog')
 panel.id='isleMap'
 panel.setAttribute('aria-labelledby','isleTitle')
 panel.innerHTML=`<style>
 #isleMap{width:min(500px,95vw,calc(94dvh - 155px));max-width:96vw;max-height:95dvh;border:0;padding:12px;background:#fff8df;color:#23564f;border-radius:26px;box-shadow:0 6px #ddc99a,0 18px 74px #06384266}
 #isleMap::backdrop{background:#103d4799;backdrop-filter:blur(4px)}
 #isleMap h2{font-size:20px;letter-spacing:-.045em;margin:5px 40px 13px 6px;color:#155e53}
 #isleMap canvas{width:100%;height:auto;border-radius:18px;box-shadow:0 2px 0 #ddc99a}
 #isleMap button{box-shadow:none}
 #isleClose{position:absolute;top:9px;right:10px;width:37px;height:37px;font-size:24px;background:#eddfbf;padding:0}
 #isleMap section{padding:12px 2px 0;display:grid;gap:8px;grid-template-columns:1fr auto;align-items:center}
 #isleMap p{margin:0 5px;font-size:14px;word-break:keep-all}
 #isleMap #isleCrew{display:flex;flex-wrap:wrap;justify-content:space-around;gap:5px;grid-column:1/-1;font-size:13px}
 #isleMap #isleCrew:empty{display:none}
 #isleMap #isleCrew span{white-space:nowrap}
 #isleMap output{font-size:13px;grid-column:1/-1;margin:0 5px;min-height:20px;color:#655735;word-break:keep-all}
 #isleFind{background:#126959;color:white;padding:12px 14px;font-size:14px}
 #isleFind:disabled{color:#594e3c;background:#eedeaf;cursor:default}
 #isleFind[aria-pressed=true]{background:#9c4a5b}
 @media(max-height:555px) and (min-aspect-ratio:6/5){
 #isleMap[open]{display:grid;grid-template-columns:auto min(37vw,228px);grid-template-rows:auto 1fr;width:fit-content;gap:8px}
 #isleMap canvas{grid-area:1/1/3/2;width:min(50vw,calc(93dvh - 24px))}
 #isleMap section{display:flex;flex-direction:column;justify-content:center;padding:0;gap:12px;text-align:center}
 #isleMap h2{font-size:16px}
 }
 </style><h2 id="isleTitle"></h2><button id="isleClose" aria-label="섬 지도 닫기">×</button>
 <canvas width="720" height="720" role="img" aria-label="현재 섬과 친구들의 위치"></canvas>
 <section><p></p><button id="isleFind"></button><p id="isleCrew"></p><output></output></section>`
 document.body.append(panel)
 const canvas=panel.querySelector('canvas')!,c=canvas.getContext('2d')!
 const find=panel.querySelector<HTMLButtonElement>('#isleFind')!
 const status=panel.querySelector('output')!
 const crew=panel.querySelector<HTMLElement>('#isleCrew')!
 let lastCrew=''
 const tag=(role:number,where:string)=>'<span style="color:'+inks[role]+'">● '+namesOf[role]+where+'</span>'
 const close=()=>panel.close()
 panel.querySelector<HTMLButtonElement>('#isleClose')!.onclick=close
 let timer=0,focus=false,key='',sheet:HTMLCanvasElement
 c.scale(2,2)
 function paint(){
  if(!panel.open)return
  const id=ctx.region(),seed=ctx.seed(),slot=ctx.active()
  const role=ctx.role??slot,other=role^1
  const next=id+'/'+seed
  if(key!==next){
   sheet=paper(id,seed)
   key=next
   panel.querySelector('h2')!.textContent=title(id)+' 지도'
  }
  const me=ctx.players[slot]!.root.position
  const buddy=locatePartner(ctx.players[1-slot]!.root,id,seed,ctx.peer)
  const p=buddy.point,{x,z}=projection(id)
  const name=namesOf[other]!
  if(!p)focus=false
  c.drawImage(sheet,0,0,360,360)
  const a=x(me.x),b=z(me.z)
  const extras=(ctx.others?.()??[]).filter(r=>r.role!==role&&r.role!==other).sort((a,b)=>a.role-b.role)
  const pins=[{role,u:a,v:b}]
  if(p)pins.push({role:other,u:x(p.x),v:z(p.z)})
  const list=extras.map(r=>{
   if(samePlace(r,id,seed)){
    pins.push({role:r.role,u:x(r.x),v:z(r.z)})
    return tag(r.role,' · '+Math.round(Math.hypot(r.x-me.x,r.z-me.z))+' m')
   }
   const where=r.zone==='room'?'집 안':r.zone==='travel'?'항해 중':r.zone===id?'다른 지형':title(r.zone)
   return tag(r.role,' · '+where)
  }).join('')
  if(list!==lastCrew){crew.innerHTML=list;lastCrew=list}
  let message=buddy.status
  if(p){
   const u=x(p.x),v=z(p.z),distance=Math.hypot(p.x-me.x,p.z-me.z)
   const dir=['동','남동','남','남서','서','북서','북','북동'][(Math.round(Math.atan2(v-b,u-a)*4/Math.PI)+8)%8]!
   message=distance<3?'바로 옆에 있어요':dir+'쪽 · 직선거리 '+Math.round(distance)+' m'
   if(focus){
    c.strokeStyle='#fffbea';c.lineWidth=3;c.setLineDash([3,4])
    c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke();c.setLineDash([])
    c.strokeStyle=inks[other]!
    c.beginPath();c.arc(u,v,15,0,Math.PI*2);c.stroke()
   }
  }
  // Leader lines retain exact positions when everyone stands at the same pier.
  const labels:{role:number,u:number,v:number,tx:number,ty:number}[]=[]
  for(const pin of pins){
   if(!extras.length&&(!focus||pin.role!==other))continue
   for(let k=0;k<16;k++){
    const angle=(pin.role+k)%4*Math.PI/2-Math.PI/2
    const dx=37+Math.floor(k/4)*26,dy=24+Math.floor(k/4)*22
    const tx=Math.max(23,Math.min(337,pin.u+dx*Math.cos(angle)))
    const ty=Math.max(11,Math.min(349,pin.v+dy*Math.sin(angle)))
    if(labels.some(l=>Math.abs(l.tx-tx)<47&&Math.abs(l.ty-ty)<20))continue
    if(pins.some(m=>Math.abs(m.u-tx)<29&&Math.abs(m.v-ty)<18))continue
    labels.push({...pin,tx,ty})
    break
   }
  }
  for(const l of labels){
   c.beginPath();c.moveTo(l.u,l.v);c.lineTo(l.tx,l.ty)
   c.strokeStyle='#fffbe7';c.lineWidth=3;c.stroke()
   c.strokeStyle=inks[l.role]!;c.lineWidth=1.35;c.stroke()
  }
  for(let i=pins.length-1;i>=0;i--){
   const pin=pins[i]!
   const crowded=pins.some((m,j)=>j<i&&Math.hypot(m.u-pin.u,m.v-pin.v)<15)
   const r=i===0?4.5:crowded?5+i*2.5:6
   dot(c,pin.u,pin.v,r+1.6,'#fffbe7')
   dot(c,pin.u,pin.v,r,inks[pin.role]!)
  }
  c.font='bold 13px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle'
  for(const l of labels){
   const value=namesOf[l.role]!
   c.fillStyle=inks[l.role]!;c.strokeStyle='#fffbe7';c.lineWidth=4
   c.strokeText(value,l.tx,l.ty);c.fillText(value,l.tx,l.ty)
  }
  find.disabled=!p
  const text=focus?'전체 보기':name+' 찾기'
  if(find.textContent!==text)find.textContent=text
  find.setAttribute('aria-pressed',String(focus))
  if(status.value!==message)status.value=message
 }
 find.onclick=()=>{focus=!focus;paint()}
 panel.onclose=()=>{if(!panel.open){clearInterval(timer);ctx.reset()}}
 function show(){
  if(panel.open)return
  clearInterval(timer)
  ctx.reset()
  focus=false
  const role=ctx.role??ctx.active()
  panel.querySelector('p')!.innerHTML=tag(role,' (나)')+'<br>'+tag(role^1,'')
  panel.showModal()
  paint()
  timer=window.setInterval(paint,160)
 }
 return {show,opened:()=>panel.open}
}
