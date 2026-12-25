import {constructionSite} from '../../world/construction-site.ts'
import {station,stationDoor,canBoardCity} from '../../world/city.ts'
import {islandPaths} from '../../world/island-paths.ts'
import type {IslandId} from '../../world/islands.ts'
import {plazaTree} from '../../world/walk.ts'
import {bottaCenter,bottaSpot} from '../../world/botta-village.ts'
import {garageCenter,garageSpot} from '../../world/village-garage.ts'
import type {Region} from '../../world/terrain.ts'
import {mainHomes} from '../../world/main-homes.ts'
import {stageCenter} from '../../world/concert.ts'
import {skylineSite} from '../../world/skyline.ts'
import {barbecueCenter,barbecueSpot} from '../../world/barbecue.ts'
import {shops} from '../../world/high-street.ts'
import {fishingStoreSite,fishingStoreDoor} from '../../world/fishing-store.ts'
import {waterparkGoal} from '../../world/waterpark.ts'
import {watercraftSite} from '../../world/watercraft-site.ts'
import {tailorCenter,tailorSpot} from '../../world/tailor-shop.ts'
import {yardCenter,yardSpot} from '../../world/boksul-yard.ts'
import {retreatSites} from '../../world/retreat-sites.ts'
import {projection,inks,dot,type Point} from './shared.ts'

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
export type Guide={key:keyof typeof places|'forge'|'port'|'angler'|`resident${number}`,label:string,ink:string,marker:Point,goal:Point}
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
export type Area={u:number,v:number,w:number,h:number}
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
/** Both map and list read the same pulse; reduced motion and sticky selection
 * keep a steady highlight rather than an independent CSS animation. */
export function guideGlow(elapsed:number,animate:boolean){
 return animate ? .5+.5*Math.cos(elapsed/850*Math.PI*2) : .6
}
export function drawCompactGuides(c:CanvasRenderingContext2D,markers:ReturnType<typeof compactMapMarkers>,selected?:Guide,pulse=.6){
 c.save();c.lineCap='round'
 const highlighted=markers.find(m=>m.guide.key===selected?.key)
 function marker(m:typeof markers[number],active=false){
  if(active){
   c.beginPath();c.moveTo(m.pin.u,m.pin.v);c.lineTo(m.u,m.v)
   c.strokeStyle='#fff9e6';c.lineWidth=4;c.stroke()
   c.strokeStyle=m.ink;c.lineWidth=1.7;c.stroke()
   dot(c,m.pin.u,m.pin.v,3.5,m.ink)
   c.globalAlpha=.25+.34*pulse
   dot(c,m.u,m.v,13+3*pulse,'#ffe6a1')
   c.globalAlpha=1
   dot(c,m.u,m.v,11.5+1.8*pulse,'#f5c963')
  }
  dot(c,m.u,m.v,9.6,'#fff9e6')
  dot(c,m.u,m.v,7.9,active?'#805d30':m.ink)
  c.fillStyle='#fff9e6';c.font='800 9.5px system-ui,sans-serif'
  c.textAlign='center';c.textBaseline='middle';c.fillText(String(m.number),m.u,m.v+.4)
 }
 for(const m of markers)if(m!==highlighted)marker(m)
 if(highlighted)marker(highlighted,true)
 c.restore()
}
