import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type {Joiner} from '../parts/house-kit.ts'
import {duskLevel} from '../parts/window-glow.ts'

const wood=0x78472e,cream=0xf4dfb8,plaster=0xffe9c4,oak=0xb77a4c,brass=0xe6ba69
// The old shop is entered via the street interaction rather than a physically
// traversable exterior booth. Keep the door closed, visible and approachable,
// with glazing revealing the existing shelves and day's barista.
export function cafeEnclosure(k:Joiner,root:T.Group,w:number){
 const panes:T.BufferGeometry[]=[]
 function glass(x:number,y:number,z:number,width:number,height:number,ry=0){
  const g=new T.PlaneGeometry(width,height);g.rotateY(ry);g.translate(x,y,z);panes.push(g)
 }
 function window(width:number,height:number,side=false){
  for(const s of [-1,1]){
   k.box(wood,s*(width/2+.05),0,.045,.105,height+.22,.13)
   k.box(wood,0,s*(height/2+.05),.045,width+.19,.105,.13)
   k.box(cream,s*width/4,0,.065,.036,height,.04)
  }
  k.box(cream,0,.15,.065,width,.045,.045)
  k.box(oak,0,-height/2-.12,side?.08:.105,width+.32,.12,side?.18:.32)
 }
 const front=.83,windowX=1.22,windowW=1.10,windowBottom=1.08,windowTop=2.46
 for(const s of [-1,1]){
  k.box(plaster,s*windowX,.65,front,1.46,.86,.19)
  k.box(plaster,s*windowX,2.65,front,1.46,.38,.19)
  for(const x of [s*.68,s*1.82])k.box(plaster,x,1.76,front,.23,1.42,.19)
  for(let i=0;i<4;i++)k.box(oak,s*windowX+(i-1.5)*.29,.61,front+.108,.26,.67,.042,undefined,.04)
  k.within(s*windowX,(windowBottom+windowTop)/2,front+.104,{},()=>window(windowW,windowTop-windowBottom))
  glass(s*windowX,(windowBottom+windowTop)/2,front+.11,windowW,windowTop-windowBottom)
  // Side windows use the same joinery and the solid wall fills the rest.
  k.within(s*w,0,-.26,{ry:s*Math.PI/2},()=>{
   k.box(plaster,0,.65,0,2.12,.86,.19)
   k.box(plaster,0,2.65,0,2.12,.38,.19)
   for(const edge of [-1,1])k.box(plaster,edge*.83,1.76,0,.47,1.42,.19)
   for(let i=0;i<6;i++)k.box(oak,(i-2.5)*.33,.61,.108,.29,.67,.042,undefined,.04)
   k.within(0,(windowBottom+windowTop)/2,.104,{},()=>window(1.18,windowTop-windowBottom,true))
  })
  glass(s*(w+.11),(windowBottom+windowTop)/2,-.26,1.18,windowTop-windowBottom,s*Math.PI/2)
 }
 // Solid lower door, glazed upper sash, frame, kick plate and handle.
 k.box(wood,0,2.62,front,1.13,.46,.22)
 for(const s of [-1,1])k.box(wood,s*.52,1.37,front+.05,.12,2.28,.21)
 k.box(oak,0,.76,front+.025,.92,1.06,.12)
 k.box(wood,0,1.36,front+.12,.92,.12,.12)
 k.box(wood,0,2.45,front+.09,.92,.12,.12)
 for(const s of [-1,1])k.box(wood,s*.42,1.91,front+.09,.085,1.02,.12)
 for(const s of [-1,1])k.box(cream,s*.19,1.91,front+.15,.036,1.02,.036)
 k.box(cream,0,1.98,front+.15,.76,.045,.04)
 glass(0,1.91,front+.12,.76,1.01)
 for(const s of [-1,1])k.box(oak,s*.23,.78,front+.10,.38,.64,.048)
 k.box(brass,0,.36,front+.13,.82,.06,.025)
 k.box(brass,.31,1.21,front+.17,.075,.21,.035);k.ball(brass,.31,1.21,front+.23,.058)
 k.box(0x9e7658,0,.17,1.25,1.26,.12,.64);k.box(0xd9c6a8,0,.245,1.22,1.13,.045,.47)
 k.box(cream,0,2.64,front+.135,.78,.20,.05)
 for(const x of [-.20,0,.20]){
  k.ball(wood,x,2.64,front+.17,.062,.083,.015,{rz:.4})
  k.box(cream,x,2.64,front+.188,.015,.11,.01,{rz:.4})
 }
 const geometry=mergeGeometries(panes);panes.forEach(p=>p.dispose())
 const material=new T.MeshStandardMaterial({color:0xdcebef,roughness:.35,transparent:true,opacity:.27,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,emissive:0xffbd72,emissiveIntensity:0})
 const m=new T.Mesh(geometry,material);m.name='cafe-glazing';m.renderOrder=2
 m.onBeforeRender=()=>{material.emissiveIntensity=.16*duskLevel.value;material.opacity=.27+.09*duskLevel.value}
 root.add(m)
}
