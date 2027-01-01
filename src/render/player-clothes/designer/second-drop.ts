import * as T from 'three'
import {shortSleeved,type DesignerOutfit} from '../../../world/wardrobe/designer-clothes.ts'
import {box,group,shape} from '../../pets/toys.ts'
import {clothShell,cord,hoop,lid,panel,panels,plain,rib,type Rows,type Shell,type Spot} from './surface.ts'
import {sparkleSleeve} from './sparkle-sets.ts'
import {skirt} from './skirt.ts'
import {t1Mark} from './t1-mark.ts'
import {teamShirt,teamSleeve,teamYoke} from './team.ts'

const turn=Math.PI/180,{smoothstep,lerp}=T.MathUtils
const mirrored=(spots:readonly Spot[],s:number)=>spots.map(([a,y])=>[a*s*turn,y] as Spot)
// Both sides of the body wear the same trim.
const pair=(draw:(s:number)=>void)=>[-1,1].forEach(draw)

const shirtRows:Rows=[[.315,.418],[.34,.432],[.50,.430],[.64,.424],[.74,.398],[.82,.345],[.88,.272],[.915,.225]]
const shirtDepth=.775
export function jersey(p:T.Group,o:DesignerOutfit){
 const s=clothShell(shirtRows,shirtDepth),white=o.id==='kd_t1_white'
 if(o.team)return teamShirt(p,s,o)
 if(white){
  // Hip to armpit: a black sweep, a sliver of white, then the red side.
  const rise=(y:number)=>smoothstep(y,.34,.72)
  const a=(y:number)=>(44+30*rise(y))*turn,b=(y:number)=>a(y)+(12-7*rise(y))*turn,c=(y:number)=>b(y)+(7-5*rise(y))*turn,d=()=>112*turn
  panels(p,s,[y=>-a(y),a,b,c,d,y=>2*Math.PI-d(),y=>2*Math.PI-c(y),y=>2*Math.PI-b(y)],
   [o.color,o.accent,o.color,o.trim,o.color,o.trim,o.color,o.accent],16,7)
 }else{
  plain(p,s,o.color,16)
  // One bend at the waist, from the hem out to the side.
  pair(k=>{
   const line=(w:number)=>(u:number):Spot=>u<.5?[k*(43+w)*turn,lerp(.318,.45,u*2)]:[k*(lerp(43,84,u*2-1)+w*(2-2*u))*turn,lerp(.45,.565,u*2-1)-w*.0028*(2*u-1)]
   if(k>0)panel(p,s,o.trim,line(0),line(7),12,2,.006);else panel(p,s,o.trim,line(7),line(0),12,2,.006)
  })
 }
 pair(k=>{
  const front=(u:number):Spot=>[k*58*turn,lerp(.70,.90,u)],back=(u:number):Spot=>[k*118*turn,lerp(.70,.90,u)]
  if(k>0)panel(p,s,o.trim,front,back,8,5,.007);else panel(p,s,o.trim,back,front,8,5,.007)
  cord(p,s,o.trim,.0085,mirrored([[26,.895],[44,.80],[66,.70]],k))
 })
 lid(p,s,o.color);hoop(p,s,white?o.color:0x36333a,.012,.325)
 t1Mark(p,s,o.trim,.185,.665,.205)
}

const jacketRows:Rows=[[.31,.40],[.35,.408],[.375,.452],[.50,.462],[.64,.450],[.74,.418],[.83,.352],[.89,.29]]
export function track(p:T.Group,o:DesignerOutfit){
 const s=clothShell(jacketRows,.79),white=o.accent,steel=0xd5d8de
 plain(p,s,o.color,18)
 if(o.team)teamYoke(p,s,o)
 else pair(k=>{
  const face=(left:(u:number)=>Spot,right:(u:number)=>Spot,nu:number,nv:number,lift:number)=>k>0?panel(p,s,o.trim,left,right,nu,nv,lift):panel(p,s,o.trim,right,left,nu,nv,lift)
  // Side panel with a slanted pocket mouth, then the red shoulder.
  face(u=>[k*(52+22*smoothstep(u,.45,1))*turn,lerp(.385,.60,u)],u=>[k*(124-22*smoothstep(u,.45,1))*turn,lerp(.385,.60,u)],10,8,.006)
  face(u=>[k*(56-6*u)*turn,lerp(.71,.88,u)],u=>[k*122*turn,lerp(.71,.88,u)],8,6,.006)
  cord(p,s,0x3a363e,.007,mirrored([[52,.385],[52,.49],[74,.60]],k))
  cord(p,s,white,.0095,mirrored([[33,.885],[47,.80],[64,.70]],k))
 })
 lid(p,s,o.color);rib(p,o.color,[[.30,.385],[.315,.425],[.365,.428],[.385,.40]],.79,44,.012)
 const neck=clothShell([[.845,.312],[.88,.322],[.93,.318],[.965,.306],[.975,.285],[.95,.262]],.84)
 plain(p,neck,o.color,8)
 // Closed zip: tape, teeth and a pull resting on the collar.
 const zip=(shell:Shell,low:number,high:number)=>{
  panel(p,shell,white,u=>[-3.2*turn,lerp(low,high,u)],u=>[3.2*turn,lerp(low,high,u)],10,2,.007)
  for(let y=low+.012;y<high-.006;y+=.0235){const at=shell.at(0,y,.011);box(p,steel,at.x,at.y,at.z,.026,.0125,.012)}
 }
 zip(s,.33,.85);zip(neck,.856,.955)
 const pull=s.at(0,.80,.022)
 box(p,steel,0,pull.y+.018,pull.z,.036,.032,.018)
 shape(p,new T.TorusGeometry(.017,.0065,6,14),steel,0,pull.y-.014,pull.z+.004)
 if(!o.team)t1Mark(p,s,o.trim,.20,.655,.205)
}

const knitRows:Rows=[[.325,.40],[.35,.452],[.43,.482],[.55,.478],[.67,.455],[.76,.41],[.84,.34],[.89,.285]]
// The same swell runs round the body and on through both arms.
const swell=(count:number,shift:number,reach:number,length:number)=>Array.from({length:count},(_,i)=>(y:number)=>(i+shift)*2*Math.PI/count+reach*Math.sin((y-.32)*2*Math.PI/length))
export function wave(p:T.Group,o:DesignerOutfit){
 const s=clothShell(knitRows,.80),n=12
 panels(p,s,swell(n,-.5,.15,.36),Array.from({length:n},(_,i)=>i%2?o.color:o.trim),26,4)
 lid(p,s,o.trim);rib(p,o.trim,[[.305,.375],[.315,.43],[.35,.44],[.375,.415]],.80,44,.02)
 rib(p,o.color,[[.835,.30],[.85,.345],[.885,.368],[.925,.356],[.948,.315],[.93,.268]],.86,36,.022)
}

// Bodice above the belt, one gently rippled skirt below it.
const bodice:Rows=[[.505,.335],[.56,.362],[.66,.392],[.75,.380],[.83,.325],[.885,.265]]
const flare:Rows=[[.155,.535],[.175,.555],[.23,.535],[.31,.485],[.39,.425],[.46,.372],[.515,.338]]
export const lemonLap:Rows=[[.20,.68],[.24,.72],[.31,.715],[.38,.70],[.44,.67],[.49,.62],[.53,.54],[.555,.45],[.57,.35]]
// Legs straight out on a chair, swing or picnic mat: a short drape over the lap
// that stays above the seat and between the armrests.
const chair:Rows=[[.30,.405],[.33,.425],[.41,.43],[.47,.425],[.51,.39],[.54,.33]]
export type Seat=false|'ride'|'chair'
export function lemon(p:T.Group,o:DesignerOutfit,seated:Seat){
 const s=clothShell(bodice,.82)
 plain(p,s,o.color,12)
 if(seated==='chair')skirt(group(p,0,0,.07),o.color,chair,.95)
 else skirt(p,o.color,seated?lemonLap:flare,.91)
 // Bent knees lift the skirt, so the belt sits a little higher on a chair.
 const up=seated?.042:0,belt=clothShell([[.492+up,.335],[.50+up,.362],[.548+up,.374],[.556+up,.35]],.86,.94)
 plain(p,belt,o.trim,4)
 const buckle=belt.at(0,.524+up,.006)
 box(p,o.accent,0,buckle.y,buckle.z,.105,.066,.026)
 // Two round collar leaves meeting at the throat.
 pair(k=>{
  const edge=(u:number):Spot=>[k*lerp(3,150,u)*turn,.868-.115*Math.sqrt(Math.max(0,Math.sin(Math.PI*Math.min(1,.06+u*.94))))]
  const neck=(u:number):Spot=>[k*lerp(3,150,u)*turn,.882]
  if(k>0)panel(p,s,o.trim,neck,edge,22,5,.016);else panel(p,s,o.trim,edge,neck,22,5,.016)
  const rim=Array.from({length:23},(_,i)=>edge(i/22))
  cord(p,s,o.trim,.0165,rim,1)
 })
 rib(p,o.trim,[[.855,.262],[.88,.282],[.91,.268],[.905,.24]],.84,36,.004)
}

// Sleeve units: the plain sleeve is one unit tall and half a unit in radius.
// The shoulder is in plain sight: close the top over the arm.
const closed=(ease:number):Rows=>[[.30,.485+ease],[.42,.42+ease],[.50,.33+ease],[.55,.20+ease],[.58,.01]]
export function sleeveCut(p:T.Group,o:DesignerOutfit){
 if(o.designer==='tangerine'||o.designer==='pink')return sparkleSleeve(p,o,closed(.045))
 if(shortSleeved(o)){
  const s=clothShell([[-.27,.475],[-.18,.49],[.0,.515],[.12,.525],...closed(.035)],1,.95),white=o.id==='kd_t1_white'
  plain(p,s,o.color,10)
  const kit=o.designer==='jersey'
  if(kit&&!o.team)panel(p,s,o.trim,u=>[48*turn,lerp(-.12,.575,u)],u=>[132*turn,lerp(-.12,.575,u)],16,6,.018)
  const hem=clothShell(white?[[-.285,.465],[-.28,.495],[-.24,.50],[-.23,.475]]:[[-.29,.465],[-.28,.505],[-.16,.515],[-.145,.485]],1,.95)
  plain(p,hem,white||!kit?o.color:o.trim,4)
  return
 }
 const cuffAt:Rows=[[-.50,.50],[-.485,.565],[-.33,.575],[-.30,.53]]
 if(o.designer==='track'){
  const s=clothShell([[-.36,.53],[-.29,.63],[-.12,.665],[.10,.625],...closed(.05)],1,.95)
  plain(p,s,o.color,14)
  if(o.team)teamSleeve(p,s,o)
  else{
   panel(p,s,o.trim,u=>[42*turn,lerp(.0,.575,u)],u=>[138*turn,lerp(.0,.575,u)],15,7,.018)
   cord(p,s,o.accent,.028,[[34*turn,.48],[34*turn,.0],[40*turn,-.32]],8)
  }
  rib(p,o.color,cuffAt,1,16,.02)
 }else if(o.designer==='wave'){
  const s=clothShell([[-.36,.54],[-.28,.67],[-.10,.725],[.10,.68],...closed(.07)],1,.95),n=8
  panels(p,s,swell(n,.5,.30,.95),Array.from({length:n},(_,i)=>i%2?o.color:o.trim),18,4)
  rib(p,o.trim,cuffAt,1,16,.035)
 }else{
  const s=clothShell([[-.36,.52],[-.29,.70],[-.14,.785],[.06,.735],[.26,.60],[.42,.47],[.50,.37],[.55,.22],[.58,.01]],1,.95,(a,y)=>.022*Math.cos(9*a)*smoothstep(-y,.0,.34))
  plain(p,s,o.color,16);rib(p,o.trim,cuffAt,1,16,.012)
 }
}
