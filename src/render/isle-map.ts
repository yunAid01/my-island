import {worldNames,selectedWorld,seatNames} from './island-storage.ts'
import {shopName} from '../world/shop-interiors.ts'
import {districtLanes} from '../world/harbor-district.ts'
import {constructionSite} from '../world/construction-site.ts'
import {station,stationDoor,canBoardCity} from '../world/city.ts'
import {spanFor,expeditionScale} from '../world/scale.ts'
import {islandPaths} from '../world/island-paths.ts'
import type {IslandId} from '../world/islands.ts'
import {plazaTree} from '../world/walk.ts'
import {bottaCenter,bottaSpot} from '../world/botta-village.ts'
import {garageCenter,garageSpot} from '../world/village-garage.ts'
import {ids,names,height,type Region} from '../world/terrain.ts'
import {harbor,rise} from '../world/harbor.ts'
import {peaks} from '../world/sky.ts'
import {samePlace,type Pose} from '../world/pair.ts'
import {ground} from '../world/journey.ts'
import {settle,gardenLane,gardenSpur} from '../world/community.ts'
import {mainHomes} from '../world/main-homes.ts'
import {groves} from '../world/home.ts'
import {fields} from '../world/fields.ts'
import {stageCenter} from '../world/concert.ts'
import {meadows} from '../world/meadow.ts'
import {depthAt} from '../world/basins.ts'
import {exhibit} from '../world/waters.ts'
import {skylineSite} from '../world/skyline.ts'
import {barbecueCenter,barbecueSpot} from '../world/barbecue.ts'
import {shops} from '../world/high-street.ts'
import {fishingStoreSite,fishingStoreDoor} from '../world/fishing-store.ts'
import {waterparkGoal} from '../world/waterpark.ts'
import {watercraftSite} from '../world/watercraft-site.ts'
import {tailorCenter,tailorSpot} from '../world/tailor-shop.ts'
import {yardCenter,yardSpot} from '../world/boksul-yard.ts'
import {retreatSites} from '../world/retreat-sites.ts'
import type {Walk} from './autowalk.ts'

type Point={x:number,z:number}
type Actor={position:Point,visible:boolean}
type Options={viewFir?:()=>void,players:readonly {root:Actor}[],active:()=>number,region:()=>Region,seed:()=>number,
 peer?:()=>Pose|null|undefined,role?:number,others?:()=>readonly Pose[],reset:()=>void,walk?:Walk,calendar?:()=>void}
const title=(id:Region)=>names[ids.indexOf(id)]!
const namesOf=worldNames
const inks=['#006481','#c3345c','#aa3c81','#3c6d2b']
export function locatePartner(buddy:Actor,id:Region,seed:number,peer?:Options['peer']):{point?:Point,status:string}{
 if(!peer)return buddy.visible?{point:buddy.position,status:''}:{status:'꾸익 섬에서 기다리는 중'}
 const p=peer()
 if(!p)return {status:'접속을 기다리는 중'}
 if(p.zone==='room')return {status:(shopName(p.room)??'집 안')+'에 있어요'}
 if(p.zone==='travel')return {status:p.city?'미래도시에 있어요':p.park?'놀이공원에 있어요':'항해 중이에요'}
 if(samePlace(p,id,seed))return {point:p,status:''}
 const place=title(p.zone)+(p.zone===id?' · 이전 항로':'')
 return {status:place+' · '+(id==='home'?'왼쪽 위 이름을 눌러 따라가세요':'본섬으로 돌아가서 합류하세요')}
}

const palette={
 home:['#b0d979','#7abd73','#55a273'],sky:['#d6edaa','#a3dc9f','#8bcfa7'],
 deep:['#798bc6','#69b7bb','#72dbcb'],ice:['#d8f5fa','#9ed6eb','#fbffff'],
 lava:['#ae7770','#82596b','#ed9668'],moon:['#b6abc9','#8d80b4','#dad0dd'],
 amazon:['#8dcc88','#4baf80','#278873'],desert:['#f4d48a','#e9b167','#d79254'],
 squirrel:['#ebc165','#db914a','#c7753e']
} as const
function projection(id:Region,town=false){
 const scale=town?2.25:id==='home'?1.04:1.76/expeditionScale
 const x=(v:number)=>180+v*scale,z=(v:number)=>(town?145:id==='home'?168:180)+v*scale
 return {x,z,scale}
}
const places={
 station:{label:canBoardCity()?'꾸익역':'꾸익역(공사중)',ink:canBoardCity()?'#367f82':'#a35e26'},
 stage:{label:'공연장',ink:'#b63263'},
 villa:{label:'별채',ink:'#9c5933'},
 myHome:{label:'우리 집',ink:'#8c5630'},
 fir:{label:'크리스마스 트리',ink:'#186146'},
 barbecue:{label:'바비큐장',ink:'#ae4834'},
 waterpark:{label:'바다 워터파크',ink:'#267a8d'},
 boatclub:{label:'파도 보트 클럽',ink:'#245f81'},
 fishingStore:{label:'파도 낚시용품점',ink:'#306f77'},
 cafe:{label:shops[0].name,ink:'#874326'},
 furniture:{label:shops[1].name,ink:'#346751'},
 tailor:{label:'바늘꽃 옷집',ink:'#a33e6b'},
 botta:{label:'보따 마을',ink:'#a74838'},
 landmark:{label:'명소',ink:'#625195'},
 garage:{label:'차고',ink:'#186681'},
 nursery:{label:'유치원',ink:'#236b54'},
 house:{label:'별장',ink:'#9c5933'},
 plot:{label:'텃밭',ink:'#236b54'},
 arena:{label:'던전 포털',ink:'#675199'}
}
type Guide={key:keyof typeof places|'forge'|'port'|'angler'|`resident${number}`,label:string,ink:string,marker:Point,goal:Point}
export function mainHomeGuide(role:number):Guide{
 const h=mainHomes[role]!
 return {key:'myHome',...places.myHome,ink:role>=2?inks[role]!:places.myHome.ink,marker:h,goal:h.door}
}
export function mapGuides(id:Region,seed:number):Guide[]{
 if(id==='home')return [
  {key:'station',...places.station,marker:station,goal:stationDoor},
  {key:'fishingStore',...places.fishingStore,marker:fishingStoreSite,goal:fishingStoreDoor},
  {key:'waterpark',...places.waterpark,marker:waterparkGoal,goal:waterparkGoal},
  {key:'boatclub',...places.boatclub,marker:watercraftSite,goal:watercraftSite},
  {key:'stage',...places.stage,marker:stageCenter,goal:{x:stageCenter.x,z:stageCenter.z+2.9}},
  {key:'villa',...places.villa,marker:constructionSite,goal:{x:constructionSite.x,z:constructionSite.z+4.45}},
  {key:'barbecue',...places.barbecue,marker:barbecueCenter,goal:barbecueSpot},
  {key:'cafe',...places.cafe,marker:shops[0],goal:shops[0].door},
  {key:'furniture',...places.furniture,marker:shops[1],goal:shops[1].door},
  {key:'tailor',...places.tailor,marker:tailorCenter,goal:tailorSpot},
  {key:'nursery',...places.nursery,marker:yardCenter,goal:yardSpot},
  {key:'garage',...places.garage,marker:garageCenter,goal:garageSpot},
  {key:'botta',...places.botta,marker:bottaCenter,goal:bottaSpot},
  {key:'fir',...places.fir,marker:plazaTree,goal:{x:plazaTree.x,z:plazaTree.z+2.1}}
 ]
 const sites=retreatSites(id,seed),site=skylineSite(id,seed)
 const list:Guide[]=(['house','plot','arena'] as const).map(key=>{
  const marker=sites[key]
  return {key,...places[key],marker,goal:{x:marker.x,z:marker.z+2.6}}
 })
 list.push({key:'landmark',ink:places.landmark.ink,label:site.name,marker:site,goal:site.goal})
 return list
}
export function expeditionGuides(id:IslandId,seed:number,homes:boolean):Guide[]{
 const guides:Guide[]=homes?[]:mapGuides(id,seed)
 for(const stop of islandPaths(id,seed).stops){
  if(stop.key==='port')guides.push({...stop,ink:'#27647d'})
  else if(stop.key==='angler')guides.splice(homes?4:3,0,{...stop,ink:'#087472'})
  else if(!homes&&stop.key==='forge')guides.push({...stop,ink:'#aa4129'})
  else if(homes&&stop.key.startsWith('resident'))guides.push({...stop,ink:'#994536'})
 }
 return guides
}
// Canvas coordinates, with half-widths and half-heights around each centre.
type Area={u:number,v:number,w:number,h:number}
function overlaps(a:Area,b:Area){
 return Math.abs(a.u-b.u)<a.w+b.w+2&&Math.abs(a.v-b.v)<a.h+b.h+2
}
export function guideLabels(id:Region,guides:Guide[],occupied:Area[],town=false){
 const {x,z}=projection(id,town)
 const points=guides.map(g=>({u:x(g.marker.x),v:z(g.marker.z),w:6,h:6}))
 const used=[...occupied,...points]
 const labels:(Area&{guide:Guide,pin:Area})[]=[]
 const order=guides.map((guide,i)=>({guide,i})).sort((a,b)=>Number(b.guide.key==='tailor')-Number(a.guide.key==='tailor'))
 for(const {guide,i} of order){
  const pin=points[i]!,w=7+guide.label.replace(' ','').length*6+(guide.label.includes(' ')?2:0),h=10
  // Prefer short leaders pointing away from the pier. Fan out if the three
  // sites share a small beach or friends are standing on their doorsteps.
  const side=pin.u<180?-1:1
  search:for(let row=0;row<16;row++){
   const offset=Math.ceil(row/2)*24*(row%2?-1:1)
   for(const dir of [side,-side]){
    const u=pin.u+(w+(guide.key==='port'?22:13))*dir,v=pin.v+offset
    const box={u,v,w,h}
    if(u<w+2||u>358-w||v<h+2||v>358-h||used.some(b=>overlaps(box,b)))continue
    used.push(box);labels.push({...box,guide,pin})
    break search
   }
  }
 }
 return labels
}
const guideGroups=[
 {name:'생활 · 상점',ink:'#426d50',keys:['myHome','villa','cafe','furniture','tailor','nursery','house','plot']},
 {name:'놀이 · 명소',ink:'#996449',keys:['waterpark','stage','barbecue','botta','fir','landmark','arena','forge']},
 {name:'이동 · 해변',ink:'#326d85',keys:['station','fishingStore','boatclub','garage','angler','port']},
 {name:'주민 · 방문',ink:'#786691',keys:[]}
]
export function groupGuides(guides:Guide[]){
 const group=(g:Guide)=>guideGroups.findIndex(cat=>cat.keys.includes(g.key))
 const rank=(g:Guide)=>group(g)===-1?3:group(g)
 const ordered=guideGroups.map((cat,i)=>({...cat,guides:guides.filter(g=>rank(g)===i)})).filter(g=>g.guides.length)
 let number=0
 return ordered.map(g=>({...g,guides:g.guides.map(guide=>({guide,number:++number,ink:g.ink}))}))
}
export function compactMapMarkers(id:Region,guides:Guide[],town=false){
 const {x,z}=projection(id,town)
 const used:{u:number,v:number}[]=[]
 return groupGuides(guides).flatMap(g=>g.guides).map(entry=>{
  const pin={u:x(entry.guide.marker.x),v:z(entry.guide.marker.z)}
  const clamp=(n:number)=>Math.max(11,Math.min(349,n))
  let u=clamp(pin.u),v=clamp(pin.v)
  const candidates=[{u,v}]
  for(let radius=11;radius<=77;radius+=11)for(let k=0;k<16;k++){
   const a=k*Math.PI/8
   candidates.push({u:clamp(pin.u+Math.cos(a)*radius),v:clamp(pin.v+Math.sin(a)*radius)})
  }
  const free=candidates.find(p=>used.every(q=>Math.hypot(p.u-q.u,p.v-q.v)>=20))
  if(free){u=free.u;v=free.v}
  used.push({u,v})
  return {...entry,u,v,pin}
 })
}
function drawCompactGuides(c:CanvasRenderingContext2D,markers:ReturnType<typeof compactMapMarkers>,selected?:Guide){
 c.save();c.lineCap='round'
 for(const m of markers){
  const active=m.guide.key===selected?.key
  if(active){
   c.beginPath();c.moveTo(m.pin.u,m.pin.v);c.lineTo(m.u,m.v)
   c.strokeStyle='#fff9e6';c.lineWidth=4;c.stroke()
   c.strokeStyle=m.ink;c.lineWidth=1.7;c.stroke()
   dot(c,m.pin.u,m.pin.v,3.5,m.ink)
   dot(c,m.u,m.v,12.3,'#fbd379')
  }
  dot(c,m.u,m.v,9.6,'#fff9e6')
  dot(c,m.u,m.v,7.9,m.ink)
  c.fillStyle='#fff9e6';c.font='800 9.5px system-ui,sans-serif'
  c.textAlign='center';c.textBaseline='middle';c.fillText(String(m.number),m.u,m.v+.4)
 }
 c.restore()
}
function dot(c:CanvasRenderingContext2D,x:number,y:number,r:number,ink:string){
 c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
}
function paper(id:Region,seed:number,town=false,mini=false){
 const span=spanFor(id)
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=mini?360:720
 const c=sheet.getContext('2d')!,{x,z,scale}=projection(id,town)
 if(!mini)c.scale(2,2)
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
 const step=mini?3:1
 for(let j=0;j<360;j+=step){
  const b=(j-z(0))/scale
  for(let i=0;i<360;i+=step){
   const a=(i-x(0))/scale
   const high=id==='sky'?ground(id,seed,a,b):height(id,a/span,b/span,seed)
   if(high===null||high<(space?-1.13:-.7)&&id!=='deep')continue
   if(id==='deep'&&Math.hypot(a,b)>11.6*span)continue
   const ink=depthAt(id,a,b)?'#4aaace':id==='sky'?tints[high>3.5*rise?0:high>2*rise?1:2]:
    high<-.37&&id!=='deep'&&!space?'#ffe1a0':
    high>2?tints[2]:high>.57?tints[1]:tints[0]
   c.fillStyle=ink;c.fillRect(i,j,step,step)
  }
 }
 const occupied:Area[]=[]
 function label(value:string,u:number,v:number){
  if(mini&&value!=='N')return
  c.font=town&&value.length===2?'800 10.5px system-ui,sans-serif':'800 12px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle'
  occupied.push({u,v,w:c.measureText(value).width/2+2,h:9})
  c.lineWidth=4;c.strokeStyle='#fff9de';c.strokeText(value,u,v)
  c.fillStyle='#285856';c.fillText(value,u,v)
 }
 function path(points:readonly (readonly [number,number])[],ink:string,size:number){
  c.beginPath();c.lineWidth=size;c.strokeStyle=ink
  for(const [a,b] of points)c.lineTo(x(a),z(b))
  c.stroke()
 }
 if(id==='home'){
  if(town){
   // Planted districts viewed at street scale, projected from the same lots.
   const patch=(a:number,b:number,w:number,h:number,ink:string)=>{
    c.beginPath();c.roundRect(x(a),z(b),w*scale,h*scale,11);c.fillStyle=ink;c.fill()
   }
   patch(-31,-31,62,20,'#92ca73')
   patch(-27,-10,46,11,'#c1df86')
   patch(-14,20,27,13,'#bbda82')
   patch(-40,9,70,11,'#c1dd7e')
   for(const side of [-1,1]){
    const u=x(side*4*span),v=z(-4*span)
    c.fillStyle='#fff9e8';c.fillRect(u-9,v-3,18,11)
    c.fillStyle=side<0?'#d45941':'#218479'
    c.beginPath();c.moveTo(u-12,v-3);c.lineTo(u,v-13);c.lineTo(u+12,v-3);c.fill()
    c.fillRect(u-2.5,v+1,5,7)
    occupied.push({u,v,w:13,h:12})
    label(selectedWorld()!=='kkuik'?seatNames()[side<0?0:1]:side<0?'윤꾸익':'박꾸익',u,v-21)
   }
   path([[0,-10],[0,44]],'#ffe1a5',12)
   dot(c,x(0),z(2),21,'#fff3bf');dot(c,x(0),z(2),19,'#ffd68a')
  }
  for(const side of [-1,1])path(gardenLane(side),'#f4d997',town?8:4)
  path(gardenSpur,'#f4d997',town?6:3)
  for(const [u,v] of groves){
   const a=x(u*span),b=z(v*span)
   c.fillStyle='#925742';c.fillRect(a-1,b-2,2,7)
   dot(c,a,b-3,5,'#2e9060');dot(c,a-1,b-5,3,'#51af65')
  }
  label('박물관 · 수족관',x(exhibit.x)+12,z(exhibit.z)-6)
  for(const m of meadows){
   c.fillStyle='#996746';c.fillRect(x(m.x)-6,z(m.z)-4,12,8)
   for(const side of [-1,0,1])dot(c,x(m.x)+side*3,z(m.z),1.25,'#dbf284')
  }
  label('들판',x(0),z(meadows[0].z)+(town?0:12))
  label('과수원',x(town?-36:-62),z(0)-13)
  c.fillStyle='#287758';c.fillRect(x(-32)-4,z(0)-5,9,10)
  dot(c,x(-32),z(0),2.5,'#ff7966')
  for(const line of districtLanes)path(line,'#efd49d',town?5:3)
  for(const field of fields){
   const a=x(field.x),b=z(field.z)
   c.fillStyle='#fff3d4';c.fillRect(a-5,b-4,10,8)
   c.fillStyle='#925742';c.fillRect(a-4,b-3,8,6)
   for(const side of [-1,1])dot(c,a+1.7*side,b-1,1.65,'#bdf369')
  }
 }
 if(id!=='home'){
  c.lineJoin='round'
  const paths=islandPaths(id,seed)
  for(const [ink,width] of [['#875a4399',5.6],['#fff1bf',3.74]] as const)
   for(const line of paths.lines)path(line.map(p=>[p.x,p.z]),ink,width)
  for(const {goal} of paths.stops)dot(c,x(goal.x),z(goal.z),3,'#fff5d4')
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
  occupied.push({u,v,w:4,h:5})
  c.fillStyle='#fff3d4';c.fillRect(u-3,v-2,6,5)
  if(town){
   c.fillStyle='#fff5dc';c.fillRect(u-7,v-3,14,10)
   label(p.name,u,v-17)
   path([[p.x,p.z],[p.x,p.z+2.88]],'#ffe7b4',4)
   c.fillStyle=({'경민':'#319667','수빈':'#c85440','서영':'#228f95','효선':'#eb4783','혜린':'#71af24'} as Record<string,string>)[p.name]??'#bc5940'
   c.fillRect(u-2,v+1,4,6)
   c.beginPath();c.moveTo(u-9,v-2);c.lineTo(u,v-10);c.lineTo(u+9,v-2);c.fill()
   continue
  }
  c.fillStyle=p.name==='효선'?'#f06caa':p.name==='혜린'?'#71af24':'#bc5940'
  c.beginPath();c.moveTo(u-4,v-1);c.lineTo(u,v-5);c.lineTo(u+4,v-1);c.fill()
 }
 const port=harbor(id,seed)
 occupied.push({u:x(port.x),v:z((port.start+port.end)/2),w:3,h:Math.abs(z(port.end)-z(port.start))/2})
 path([[port.x,port.start],[port.x,port.end]],'#b76a42',5)
 path([[port.x,port.start],[port.x,port.end]],'#ffcb80',2)
 if(!town&&id==='home')label('부두',x(port.x)+19,z(port.end)-7)
 label('N',334,19)
 c.fillStyle='#fff4bf';c.beginPath();c.moveTo(334,29);c.lineTo(341,47);c.lineTo(334,43);c.lineTo(327,47);c.fill()
 return {sheet,occupied,guides:mini?[]:mapGuides(id,seed)}
}

// Only the local pair has scene actors. The other seats come from the live
// channel, and are never projected onto a different island or seed.
export function livePins(ctx:Options){
 const seat=ctx.active(),role=ctx.role??seat,id=ctx.region(),seed=ctx.seed()
 const pins=[{role,point:ctx.players[seat]!.root.position}]
 const buddy=locatePartner(ctx.players[1-seat]!.root,id,seed,ctx.peer)
 if(buddy.point)pins.push({role:role^1,point:buddy.point})
 for(const p of ctx.others?.()??[]){
  if(p.role!==role&&p.role!==(role^1)&&samePlace(p,id,seed))pins.push({role:p.role,point:p})
 }
 return pins
}

function pocketMap(ctx:Options,show:()=>void){
 const game=document.getElementById('game')!,bar=game.querySelector('aside')!
 const box=document.createElement('div')
 box.id='pocketMap'
 box.innerHTML=`<style>
 #game #pocketMap{position:absolute;top:calc(var(--top) + var(--shelf,70px) + 13px);right:var(--edge);--size:clamp(110px,18vh,156px);width:var(--size)}
 #game #pocketMap button{display:block;padding:0;background:#fff7de;border:3px solid #fffbed;box-shadow:var(--shade);color:#295f4c}
 #game #pocketMap canvas{width:100%;height:auto;aspect-ratio:1;border-radius:21px}
 #game #pocketMap [data-open]{width:100%;border-radius:24px;overflow:hidden}
 #game #pocketMap [data-fold]{position:absolute;bottom:-7px;left:-6px;width:32px;height:32px;border-radius:50%;font-size:20px;line-height:1}
 #game #pocketMap [aria-expanded=false]{position:static;margin-left:auto;width:auto;font-size:12px;border-radius:13px;padding:6px 10px}
 #game:is(.indoors,.tour,.working,.fishing,.firPortrait) #pocketMap{display:none}
 @media(max-width:675px){#game #pocketMap{--size:clamp(84px,26vw,112px)}}
 @media(max-height:530px){#game #pocketMap{--size:clamp(72px,22vh,94px)}}
 </style><button type="button" data-open aria-haspopup="dialog" aria-label="실시간 지도 크게 보기"><canvas width="288" height="288" aria-hidden="true"></canvas></button>
 <button type="button" data-fold aria-label="실시간 지도 접기" aria-expanded="true">−</button>`
 game.append(box)
 // When controls wrap on a phone, anchor below their actual last row.
 const place=()=>box.style.setProperty('--shelf',bar.offsetHeight+'px')
 new ResizeObserver(place).observe(bar)
 place()
 const canvas=box.querySelector('canvas')!,c=canvas.getContext('2d')!
 c.scale(2,2)
 const open=box.querySelector<HTMLButtonElement>('[data-open]')!,fold=box.querySelector<HTMLButtonElement>('[data-fold]')!
 open.onclick=show
 fold.onclick=()=>{
  open.hidden=!open.hidden
  fold.textContent=open.hidden?'지도 ＋':'−'
  fold.setAttribute('aria-expanded',String(!open.hidden))
  fold.setAttribute('aria-label',open.hidden?'실시간 지도 펼치기':'실시간 지도 접기')
 }
 let prev=-Infinity,last='',sheet:HTMLCanvasElement|undefined
 return (hidden=false)=>{
  if(box.hidden!==hidden)box.hidden=hidden
  const now=performance.now()
  if(hidden||open.hidden||now-prev<100)return
  prev=now
  const pins=livePins(ctx),id=ctx.region(),seed=ctx.seed()
  const town=id==='home'&&pins.every(({point})=>Math.max(Math.abs(point.x),Math.abs(point.z))<41)
  const key=id+'/'+seed+'/'+town
  if(!sheet||last!==key){
   sheet=paper(id,seed,town,true).sheet
   last=key
  }
  c.drawImage(sheet,0,0,144,144)
  const {x,z}=projection(id,town)
  const points=pins.map(({role,point})=>({role,u:x(point.x)*.4,v:z(point.z)*.4}))
  const labels:{u:number,v:number}[]=[]
  c.textAlign='center';c.textBaseline='middle';c.font='900 14px system-ui,sans-serif';c.lineCap='round'
  // Fan out initials and connect each to the exact dot, even when all four
  // players are standing on the same pier or tea-table side of the plaza.
  points.forEach(({u,v,role},i)=>{
   for(let j=0;j<24;j++){
    const a=((j%8)+i*2)*Math.PI/4-Math.PI/2,d=19+Math.floor(j/8)*15
    const tx=u+Math.cos(a)*d,ty=v+Math.sin(a)*d
    if(tx<15||ty<15||tx>129||ty>129||labels.some(l=>Math.hypot(tx-l.u,ty-l.v)<24)||
       points.some(p=>Math.hypot(tx-p.u,ty-p.v)<16))continue
    labels.push({u:tx,v:ty})
    c.beginPath();c.moveTo(u,v);c.lineTo(tx,ty)
    c.lineWidth=4;c.strokeStyle='#fffbe8';c.stroke()
    c.lineWidth=2;c.strokeStyle=inks[role]!;c.stroke()
    dot(c,tx,ty,12,'#fffbe8');dot(c,tx,ty,10,inks[role]!)
    c.fillStyle='#fff';c.fillText(i?namesOf[role]![0]!:'나',tx,ty+.5)
    break
   }
  })
  for(let i=points.length-1;i>=0;i--){
   const {u,v,role}=points[i]!
   dot(c,u,v,i?4.2:5.2,'#fffbe8');dot(c,u,v,i?2.9:3.8,inks[role]!)
  }
  const members=pins.map(({role},i)=>namesOf[role]+(i?'':'(나)')).join(', ')
  if(open.dataset.members!==members){
   open.dataset.members=members
   open.setAttribute('aria-label','실시간 지도 크게 보기 · '+members)
   open.title=members
  }
 }
}

export function isleMap(ctx:Options){
 const panel=document.createElement('dialog')
 panel.id='isleMap'
 panel.setAttribute('aria-labelledby','isleTitle')
 panel.innerHTML=`<style>
 #isleMap{width:min(500px,95vw,max(290px,calc(94dvh - 204px)));max-width:96vw;max-height:95dvh;border:0;padding:12px;background:#fff8df;color:#23564f;border-radius:26px;box-shadow:0 6px #ddc99a,0 18px 74px #06384266}
 #isleMap::backdrop{background:#4a2f1f7a}
 #isleMap h2{font-size:20px;letter-spacing:-.045em;margin:5px 40px 13px 6px;color:#155e53}
 #isleMap canvas{width:100%;height:auto;border-radius:18px;box-shadow:0 2px 0 #ddc99a}
 #isleMap button{box-shadow:none}
 #isleMap nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:7px;margin:8px 0 0}
 #isleMap nav:empty{display:none}
 #isleMap nav .mapGroup{border:1px solid #e1d8b6;border-radius:12px;padding:5px;background:#fffdf2;min-width:0}
 #isleMap nav .mapGroup h3{font-size:11px;color:var(--ink);font-weight:900;margin:2px 3px 4px}
 #isleMap nav .mapGroup:last-child:nth-child(odd){grid-column:1/-1}
 #isleMap nav .mapGroup:last-child:nth-child(odd) .mapPlaces{grid-template-columns:repeat(2,minmax(0,1fr))}
 #isleMap .mapPlaces{display:grid;gap:2px}
 #isleMap .mapPlaces button{display:flex;align-items:center;gap:6px;justify-content:flex-start;min-width:0;min-height:27px;width:100%;padding:3px 4px;border-radius:7px;text-align:left;background:transparent;color:#31594a;font-size:11.5px;font-weight:750;line-height:1.25;letter-spacing:-.025em;word-break:keep-all}
 #isleMap .mapPlaces button span:first-child,#isleMap #islePicked strong{display:grid;place-items:center;flex:0 0 17px;height:17px;border-radius:50%;color:white;background:var(--ink);font-size:10px;font-weight:900}
 #isleMap .mapPlaces button:hover,#isleMap .mapPlaces button:focus-visible,#isleMap .mapPlaces button[aria-current=true]{background:#f2e8d0;outline-offset:1px}
 #isleMap canvas[role=img]{touch-action:manipulation}
 #isleMap #islePicked{background:#f1ead2;border-radius:12px;display:flex;gap:7px;align-items:center;padding:7px 9px;margin-top:6px;min-height:38px;font-size:12px}
 #isleMap #islePicked span{flex:1;min-width:0;word-break:keep-all}
 #isleMap #islePicked button{background:#26705a;color:white;font-size:12px;font-weight:900;padding:6px 10px;white-space:nowrap;border-radius:9px}
 #isleMap #islePicked button:disabled{display:none}
 @media(max-width:405px){#isleMap nav{gap:5px}#isleMap .mapPlaces button{font-size:11px;min-height:28px}#isleMap nav .mapGroup{padding:3px}}
 @media(max-height:615px){#isleMap nav{max-height:145px;overflow:auto;overscroll-behavior:contain}}
 @media(max-width:600px) and (min-height:650px){
 #isleMap canvas{display:block;margin:auto;max-width:min(100%,max(250px,calc(94dvh - 500px)),78vw)}
 #isleMap nav .mapPlaces button{min-height:26px}
 #isleMap #islePicked{min-height:34px;padding:5px 8px}
 #isleMap section{gap:4px;padding-top:7px}
 #isleMap #isleFind{padding:9px 10px}
 }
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
 #isleMap[open]{display:grid;grid-template-columns:auto min(39vw,228px);grid-template-rows:auto auto auto 1fr;width:fit-content;gap:8px}
 #isleMap canvas{grid-area:1/1/5/2;width:min(50vw,calc(93dvh - 24px))}
 #isleMap nav{margin:0}
 #isleMap section{display:flex;flex-direction:column;justify-content:center;padding:0;gap:8px;text-align:center}
 #isleMap h2{font-size:16px}
 }
 #isleMap #isleCalendar{grid-column:1/-1;background:#e3d5ed;color:#573f74;min-height:35px;font-size:13px;border-radius:12px;padding:5px 12px}
 @media(min-width:720px) and (min-aspect-ratio:6/5){
 #isleMap[open]{display:grid;width:min(900px,94vw,calc(135dvh - 25px));grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);grid-template-rows:auto auto 1fr auto;gap:8px;padding:14px}
 #isleMap h2{grid-column:1/-1;font-size:20px;min-height:28px;margin:2px 180px 2px 5px}
 #isleMap canvas{grid-area:2/1/5/2;width:100%;height:auto;align-self:center}
 #isleMap #islePicked{grid-area:2/2;margin:0}
 #isleMap nav{grid-area:3/2;margin:0;max-height:none;align-self:start}
 #isleMap section{grid-area:4/2;padding:3px 2px 0}
 #isleMap .mapPlaces button{font-size:12px;min-height:30px}
 }
 #isleMap #isleScale{position:absolute;top:10px;right:54px;padding:8px 12px;background:#d3ebcb;color:#194f48;font-size:13px;border-radius:20px}
 @media(max-height:555px) and (min-aspect-ratio:6/5){#isleMap #isleScale{right:auto;left:20px;top:19px}}
 </style><button id="isleScale"></button><h2 id="isleTitle"></h2><button id="isleClose" aria-label="섬 지도 닫기">×</button>
 <canvas width="720" height="720" role="img" aria-label="현재 섬과 친구들의 위치"></canvas>
 <div id="islePicked" aria-live="polite"><strong hidden></strong><span>지도 번호를 누르면 장소를 확인할 수 있어요.</span><button disabled>걸어가기</button></div><nav aria-label="걸어갈 곳 선택"></nav>
 <section><p></p><button id="isleFind"></button><p id="isleCrew"></p><output></output><button id="isleCalendar" hidden>생활 달력 · 별빛 소원</button></section>`
 document.body.append(panel)
 const canvas=panel.querySelector('canvas')!,c=canvas.getContext('2d')!
 const scaleButton=panel.querySelector<HTMLButtonElement>('#isleScale')!
 let town=false,homes=false
 scaleButton.onclick=()=>{
  if(ctx.region()==='home')town=!town
  else homes=!homes
  paint()
 }
 const find=panel.querySelector<HTMLButtonElement>('#isleFind')!
 const status=panel.querySelector('output')!
 const crew=panel.querySelector<HTMLElement>('#isleCrew')!
 let lastCrew=''
 const tag=(role:number,where:string)=>'<span style="color:'+inks[role]+'">● '+namesOf[role]+where+'</span>'
 const close=()=>panel.close()
 const calendarButton=panel.querySelector<HTMLButtonElement>('#isleCalendar')!
 calendarButton.hidden=!ctx.calendar
 calendarButton.onclick=()=>{close();ctx.calendar?.()}
 panel.querySelector<HTMLButtonElement>('#isleClose')!.onclick=close
 const routes=panel.querySelector('nav')!
 let timer=0,focus=false,key='',map:ReturnType<typeof paper>
 let badges:ReturnType<typeof compactMapMarkers>=[]
 let selected:Guide|undefined
 let hover:Guide|undefined
 const picked=panel.querySelector<HTMLElement>('#islePicked')!
 const pickedIcon=picked.querySelector('strong')!,pickedText=picked.querySelector('span')!,pickedWalk=picked.querySelector('button')!
 function badgeAt(e:MouseEvent){
  const r=canvas.getBoundingClientRect(),u=360*(e.clientX-r.left)/r.width,v=360*(e.clientY-r.top)/r.height
  return badges.map(b=>({b,d:Math.hypot(u-b.u,v-b.v)})).filter(v=>v.d<=12).sort((a,b)=>a.d-b.d)[0]?.b
 }
 function selectGuide(guide?:Guide){
  selected=guide
  const marker=badges.find(b=>b.guide.key===guide?.key)
  pickedIcon.hidden=!marker
  pickedWalk.disabled=!guide
  pickedText.textContent=guide?.label??'지도 번호를 누르면 장소를 확인할 수 있어요.'
  if(marker){pickedIcon.textContent=String(marker.number);picked.style.setProperty('--ink',marker.ink)}
  for(const button of routes.querySelectorAll<HTMLButtonElement>('[data-walk]'))button.setAttribute('aria-current',String(button.dataset.walk===guide?.key))
 }
 pickedWalk.onclick=()=>{if(selected)routes.querySelector<HTMLButtonElement>('[data-walk="'+selected.key+'"]')?.click()}
 canvas.onclick=e=>{
  if(!ctx.walk)return
  const badge=badgeAt(e)
  selectGuide(badge?.guide)
  paint()
 }
 canvas.onpointermove=e=>{
  hover=ctx.walk?badgeAt(e)?.guide:undefined
  canvas.style.cursor=hover?'pointer':'default'
 }
 canvas.onpointerleave=()=>{hover=undefined}
 c.scale(2,2)
 function paint(){
  if(!panel.open)return
  const id=ctx.region(),seed=ctx.seed(),slot=ctx.active()
  const role=ctx.role??slot,other=role^1
  if(id!=='home')town=false
  const layer=id+'/'+seed+'/'+town+'/'+role
  const next=layer+'/'+homes
  if(key!==next){
   hover=undefined
   if(!key.startsWith(layer+'/')){
    map=paper(id,seed,town)
    if(id==='home')map.guides.push(mainHomeGuide(role))
   }
   if(id!=='home')map.guides=expeditionGuides(id,seed,homes)
   routes.classList.toggle('trails',id!=='home')
   scaleButton.textContent=id==='home'?town?'섬 전체':'마을 확대':homes?'시설 보기':'주민 집 보기'
   key=next
   panel.querySelector('h2')!.textContent=town?'마을 지도':title(id)+' 지도'
   routes.replaceChildren()
   badges=compactMapMarkers(id,map.guides,town)
   const previous=selected?.key
   if(ctx.walk)for(const group of groupGuides(map.guides)){
    const groupNode=document.createElement('div')
    groupNode.className='mapGroup';groupNode.style.setProperty('--ink',group.ink)
    const heading=document.createElement('h3');heading.textContent=group.name
    const list=document.createElement('div');list.className='mapPlaces'
    for(const {guide,number} of group.guides){
     const {label,key,goal}=guide
     const button=document.createElement('button')
     const badge=document.createElement('span'),text=document.createElement('span')
     badge.textContent=String(number);text.textContent=label
     button.type='button';button.append(badge,text);button.dataset.walk=key
     button.title=label+' 걸어가기'
     button.onfocus=button.onpointerenter=()=>{hover=guide}
     button.onblur=button.onpointerleave=()=>{hover=undefined}
     button.onclick=()=>{
      if(!panel.open||id!==ctx.region()||seed!==ctx.seed())return
      close()
      ctx.walk?.(goal.x,goal.z,()=>{if(key==='fir')ctx.viewFir?.()})
     }
     list.append(button)
    }
    groupNode.append(heading,list);routes.append(groupNode)
   }
   selectGuide(map.guides.find(g=>g.key===previous))
  }
  const me=ctx.players[slot]!.root.position
  const buddy=locatePartner(ctx.players[1-slot]!.root,id,seed,ctx.peer)
  const p=buddy.point,{x,z}=projection(id,town)
  const name=namesOf[other]??"친구"
  if(!p)focus=false
  c.drawImage(map.sheet,0,0,360,360)
  const a=x(me.x),b=z(me.z)
  const extras=(ctx.others?.()??[]).filter(r=>r.role!==role&&r.role!==other).sort((a,b)=>a.role-b.role)
  const pins=[{role,u:a,v:b}]
  if(p)pins.push({role:other,u:x(p.x),v:z(p.z)})
  const list=extras.map(r=>{
   if(samePlace(r,id,seed)){
    pins.push({role:r.role,u:x(r.x),v:z(r.z)})
    return tag(r.role,' · '+Math.round(Math.hypot(r.x-me.x,r.z-me.z))+' m')
   }
   const where=r.zone==='room'?'집 안':r.zone==='travel'?'항해 중':r.zone===id?'이전 항로':title(r.zone)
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
  // Preview the same paved branch that the automatic walk will follow.
  const preview=hover??selected
  if(preview&&id!=='home'){
   const path=islandPaths(id,seed).follow(me,preview.goal,(x,z)=>ground(id,seed,x,z)!==null)
   if(path.length){
    c.save();c.beginPath();c.moveTo(a,b)
    let meters=0,previous=me
    for(const point of path){
     meters+=Math.hypot(point.x-previous.x,point.z-previous.z)
     c.lineTo(x(point.x),z(point.z));previous=point
    }
    c.lineJoin='round';c.lineCap='round'
    c.lineWidth=5;c.strokeStyle='#fff9e6';c.stroke()
    c.strokeStyle=preview.ink;c.lineWidth=3;c.stroke()
    c.setLineDash([1,6]);c.strokeStyle='#ffefbe';c.lineWidth=1.6;c.stroke()
    c.restore()
    message=preview.label+'까지 산책길로 약 '+Math.round(meters)+' m'
   }
  }
  for(let i=pins.length-1;i>=0;i--){
   const pin=pins[i]!
   const crowded=pins.some((m,j)=>j<i&&Math.hypot(m.u-pin.u,m.v-pin.v)<15)
   const r=i===0?4.5:crowded?5+i*2.5:6
   dot(c,pin.u,pin.v,r+1.6,'#fffbe7')
   dot(c,pin.u,pin.v,r,inks[pin.role]!)
  }
  drawCompactGuides(c,badges,selected??hover)
  find.disabled=!p
  const text=focus?'전체 보기':name+' 찾기'
  if(find.textContent!==text)find.textContent=text
  find.setAttribute('aria-pressed',String(focus))
  if(status.value!==message)status.value=message
 }
 find.onclick=()=>{focus=!focus;if(focus)town=false;paint()}
 panel.onclose=()=>{if(!panel.open){clearInterval(timer);ctx.reset()}}
 function show(){
  if(panel.open)return
  clearInterval(timer)
  ctx.reset()
  focus=false;homes=false;hover=undefined;selectGuide()
  const here=ctx.players[ctx.active()]!.root.position
  town=ctx.region()==='home'&&Math.max(Math.abs(here.x),Math.abs(here.z))<41
  const role=ctx.role??ctx.active()
  panel.querySelector('p')!.innerHTML=tag(role,' (나)')+'<br>'+tag(role^1,'')
  panel.showModal()
  paint()
  timer=window.setInterval(paint,160)
 }
 const tick=pocketMap(ctx,show)
 return {show,opened:()=>panel.open,tick}
}
