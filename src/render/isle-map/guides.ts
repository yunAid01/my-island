import type {Region} from '../../world/land/terrain.ts'
import {projection,dot} from './shared.ts'
import type {Guide} from './guide-data.ts'
export {mainHomeGuide,mapGuides,expeditionGuides,type Guide} from './guide-data.ts'

// Canvas coordinates, with half-widths and half-heights around each centre.
export type Area={u:number,v:number,w:number,h:number}
function overlaps(a:Area,b:Area){
 return Math.abs(a.u-b.u)<a.w+b.w+2&&Math.abs(a.v-b.v)<a.h+b.h+2
}
// Hemmed in by neighbours, so these choose their places first.
const crowded=(key:string)=>['hammers','tailor','fir','rail-sunset','rail-sparkle','frontPort','exchange','mineshop'].includes(key)
export function guideLabels(id:Region,guides:Guide[],occupied:Area[],town=false){
 const {x,z}=projection(id,town)
 const points=guides.map(g=>({u:x(g.marker.x),v:z(g.marker.z),w:6,h:6}))
 const used=[...occupied,...points]
 const labels:(Area&{guide:Guide,pin:Area})[]=[]
 const order=guides.map((guide,i)=>({guide,i})).sort((a,b)=>Number(crowded(b.guide.key))-Number(crowded(a.guide.key)))
 for(const {guide,i} of order){
  const pin=points[i]!,w=7+guide.label.replace(' ','').length*6+(guide.label.includes(' ')?2:0),h=10
  // Prefer short leaders pointing away from the pier. Fan out if the three
  // sites share a small beach or friends are standing on their doorsteps.
  const side=pin.u<180?-1:1
  const labelU=Math.max(2,Math.min(358,pin.u)),labelV=Math.max(h+2,Math.min(358-h,pin.v))
  search:for(let reach=0;reach<=320;reach+=10)for(let row=0;row<60;row++){
   const offset=Math.ceil(row/2)*12*(row%2?-1:1)
   for(const dir of [side,-side]){
    const u=labelU+(w+(guide.key==='port'?22:13)+reach)*dir,v=labelV+offset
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
 {name:'생활 · 상점',ink:'#426d50',keys:['myHome','friends','cafe','mileageShop','market','florist','works','furniture','tailor','pets','exchange','mineshop','hammers','nursery','house','plot']},
 {name:'놀이 · 명소',ink:'#996449',keys:['aquarium','garden','insectarium','studio','sauna','waterpark','hillPark','stage','barbecue','botta','fir','landmark','arena','forge','mine']},
 {name:'이동 · 해변',ink:'#326d85',keys:['station','frontPort','busTerminal','fishingStore','boatclub','hillPier','garage','angler','port','rail-sunset','rail-breakfast','rail-lantern','rail-sparkle','rail-gather']},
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
  c.fillStyle='#fff9e6';c.font='800 9.5px Jua,system-ui,sans-serif'
  c.textAlign='center';c.textBaseline='middle';c.fillText(String(m.number),m.u,m.v+.4)
 }
 for(const m of markers)if(m!==highlighted)marker(m)
 if(highlighted)marker(highlighted,true)
 c.restore()
}
