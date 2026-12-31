import * as T from 'three'
import {lavaFlow} from '../../world/land/lava-flow.ts'
import {islandPaths} from '../../world/land/island-paths.ts'
import {stillGround as ground} from '../../world/travel/journey.ts'
import {mason,sides,type Mason} from '../sky/landmarks/mason.ts'

type Point={x:number,z:number}
const gap=.3
// Stretches where a road has no way around the lava, as evenly spaced points.
export function lavaCrossings(seed:number){
 const {lines,lots}=islandPaths('lava',seed),found:Point[][]=[]
 for(const line of lines.slice(1)){
  let span:Point[]=[],rest=9
  const close=()=>{if(span.length>4)found.push(span.slice(0,span.length-Math.max(0,rest-3)));span=[];rest=9}
  const recent:Point[]=[]
  for(let i=1;i<line.length;i++){
   const a=line[i-1]!,b=line[i]!,n=Math.max(1,Math.round(Math.hypot(b.x-a.x,b.z-a.z)/gap))
   for(let k=0;k<n;k++){
    const p={x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n}
    // Widen the test to both verges, so a glancing channel is spanned too.
    const vx=(b.z-a.z)/(n*gap)*1.3,vz=(a.x-b.x)/(n*gap)*1.3
    const hot=Math.max(lavaFlow(seed,p.x,p.z,lots),lavaFlow(seed,p.x+vx,p.z+vz,lots),lavaFlow(seed,p.x-vx,p.z-vz,lots))>-.03
    if(hot){
     if(!span.length)span.push(...recent)
     span.push(p);rest=0
    }else if(span.length){
     span.push(p)
     if(++rest>6)close()
    }
    recent.push(p);if(recent.length>3)recent.shift()
   }
  }
  close()
 }
 return found
}

// Hewn basalt laid across the channel, three stones to a course, between low
// kerbs. Lamp posts stand at both ends. Each course rests on the slope it
// crosses, so walking over the bridge follows exactly the same ground as before.
const basalt=[0x8f7a80,0x9d878a,0x7f6b74,0xa8918f],kerb=[0x5c4b56,0x6a5762],brass=0xf0a93c
export function lavaBridges(parent:T.Object3D,seed:number){
 const k=mason(seed+71),laid:Point[]=[],root=new T.Group(),y=(x:number,z:number)=>ground('lava',seed,x,z)??0
 for(const points of lavaCrossings(seed)){
  const slabs=points.filter((_,i)=>i%2===0)
  slabs.forEach((p,i)=>{
   if(laid.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.45))return
   const a=slabs[Math.max(0,i-2)]!,b=slabs[Math.min(slabs.length-1,i+2)]!
   const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d
   const pitch=Math.atan2(y(p.x+ux*.5,p.z+uz*.5)-y(p.x-ux*.5,p.z-uz*.5),1)
   const roll=Math.atan2(y(p.x+uz*1.4,p.z-ux*1.4)-y(p.x-uz*1.4,p.z+ux*1.4),2.8)
   k.within(p.x,y(p.x,p.z),p.z,{rx:-pitch,ry:Math.atan2(ux,uz),rz:roll},()=>course(k,i,i===0||i===slabs.length-1))
  })
  laid.push(...slabs)
 }
 if(!k.count())return
 // The roads batch their props once more; the shape still leaves with the island.
 k.finish(root,'lava-bridge',{cap:0x6a5862,day:.5}).userData.ownGeometry=true;parent.add(root)
}
function course(k:Mason,i:number,end:boolean){
 k.block(kerb[0]!,0,-.42,0,3.3,.38,.68)
 const shift=i%2?.32:-.32,cuts=[-1.6,-.5+shift,.55+shift*.6,1.6]
 for(let j=0;j<3;j++)k.block(k.pick(basalt),(cuts[j]!+cuts[j+1]!)/2,-.12,0,cuts[j+1]!-cuts[j]!-.03,.17+.02*k.roll(),.57,undefined,.045)
 for(const s of sides){
  k.as({cap:.4},()=>k.block(k.pick(kerb),1.74*s,-.1,0,.36,.44+.05*k.roll(),.6,{ry:.05*(k.roll()-.5)},.07))
  if(!end)continue
  k.prism(kerb[1]!,1.74*s,-.3,0,.36,.29,1.25,6,{},.05);k.prism(basalt[1]!,1.74*s,.93,0,.4,.36,.14,6,{},.04)
  k.as({glow:1,gloss:.4},()=>k.lathe(0xffa03c,1.74*s,1.06,0,[[.13,0],[.18,.14],[.14,.34],[0,.42]],8))
  k.as({gloss:.7},()=>{for(let a=0;a<3;a++)k.sweep(brass,[[1.74*s+.19*Math.sin(a*2.1),1.04,.19*Math.cos(a*2.1)],[1.74*s+.24*Math.sin(a*2.1),1.26,.24*Math.cos(a*2.1)],[1.74*s,1.54,0]],()=>.025,4,4)})
 }
}
