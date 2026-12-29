import {spanFor} from '../world/scale.ts'
import {forgeSite,forgeReserved} from '../world/forge-site.ts'
import {islandPaths} from '../world/island-paths.ts'
import {islandTrees} from '../world/island-trees.ts'
import {skylineSite,skylineReserved} from '../world/skyline.ts'
import {settle} from '../world/community.ts'
import {coast} from '../world/home.ts'
import {longShoreGap} from '../world/homestead/long-shore.ts'
import {quayReserved} from '../world/harbor-town/quay.ts'
import * as T from 'three'
import {highlandReserved} from '../world/homestead/highland.ts'
import {height,type Region} from '../world/terrain.ts'
import {retreatSites,retreatReserved} from '../world/retreat-sites.ts'
import {batch,group,oval,shape} from './toys.ts'
import {ancientTrunk,basalt,boulderGeometry,lunarHalt,pyramid,trunkStair} from './island-monuments.ts'

// Behind the pools the lane of domed houses looks straight out over the water.
const parkView=(x:number,z:number)=>x>-44&&x<-8&&z>96&&z<122
export function landmarks(parent:T.Object3D,id:Region,seed:number){
 const span=spanFor(id)
 const root=group(parent)
 const forge=id==='home'?null:forgeSite(id,seed)
 const roads=id==='home'?null:islandPaths(id,seed)
 const lots=settle(id,seed).residents
 const retreat=id==='home'?null:retreatSites(id,seed)
 const grove=id==='home'?[]:islandTrees(id,seed)
 const landmark=id==='home'?null:skylineSite(id,seed)
 const nearHome=(x:number,z:number)=>lots.some(h=>Math.hypot(x*span-h.x,z*span-h.z+1.45)<7)
 let n=seed+136
 const rnd=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const cone=new T.ConeGeometry(1,1,6)
 const pillar=new T.CylinderGeometry(.78,1,1,7)
 const boulder=id==='moon'?boulderGeometry():new T.DodecahedronGeometry(1,0)
 const at=(x:number,z:number,fixed=false)=>{
  const g=group(root,x,height(id,x,z,seed),z)
  // Consume the same random draws even when a prop is outside the visible set.
  if(!fixed&&(roads?.near(x*span,z*span,id==='lava'?6.3:3.5)||grove.some(p=>Math.hypot(x*span-p.x,z*span-p.z-1)<(id==='lava'?7.5:id==='moon'?4.8:3.6))||
    forge&&forgeReserved(forge,x*span,z*span,id==='lava'?5:2.8)||
    retreat&&retreatReserved(retreat,x*span,z*span)||
    landmark&&skylineReserved(landmark,x*span,z*span,id==='lava'?5.4:4.2)))g.removeFromParent()
  if(id==='amazon'||id==='ice'||id==='deep'||id==='squirrel'&&x!==0)g.scale.set(.4,.75,.4)
  return g
 }
 if(id==='moon'){
  for(let i=0;i<143;i++){
   const x=rnd()*21-10.5,z=rnd()*21-10.5
   if(nearHome(x,z)||height(id,x,z,seed)<-.48||Math.abs(x)<1.1&&z>6)continue
   const g=at(x,z),w=.063+rnd()**4*.58
   shape(g,boulder,0x746e90,0,.34*w,0,w*.74,w,w*.6).rotation.y=i
   if(i%5===0)for(let j=-1;j<=1;j++)shape(g,pillar,j?0x93dcf7:0xdcbbff,j*.097,.34,0,.11,.94-.32*Math.abs(j),.1).rotation.z=-j*.42
  }
  const station=at(-5.9,-4,true)
  lunarHalt(station)
  batch(root,true);return
 }
 // A tree needs level soil all round its trunk; on the cliff face it would hang.
 const level=(x:number,z:number)=>{const y=height(id,x,z,seed);return [[-.35,0],[.35,0],[0,-.35],[0,.35],[0,.6]].every(([u,v])=>Math.abs(height(id,x+u!,z+v!,seed)-y)<.22)}
 const pine=(x:number,z:number,size:number)=>{
  const g=at(x,z)
  g.scale.setScalar(size)
  shape(g,pillar,0x814332,0,.48,0,.14,1,.14)
  for(let j=0;j<3;j++){
   const w=.7-j*.13
   shape(g,cone,[0x215947,0x277654,0x459354][j]!,0,1+j*.48,0,w,1.43,w)
  }
 }
 if(id==='home'){
  for(let i=0;i<22;i++){
   const x=rnd()*16-8,z=-10-rnd()*2.8
   // The terminal and the lighthouse keep their side of the hill open to the sea.
   const open=x*span>8||highlandReserved(x*span,z*span,1)
   if(Math.abs(x)>1.45&&height(id,x,z,0)>1.3){const size=.51+rnd()*.52;if(!open&&level(x,z))pine(x,z,size)}
  }
  for(let i=0;i<52;i++){
   const a=i*2.4,r=coast(a)+.56+rnd()*.9
   if(Math.sin(a)<-.39)continue
   const w=.16+rnd()*.64
   if(Math.abs(r*Math.cos(a))<2.65&&r*Math.sin(a)>14||quayReserved(r*Math.cos(a)*span,r*Math.sin(a)*span,w*3.4)||longShoreGap(r*Math.cos(a)*span,r*Math.sin(a)*span)>-8||parkView(r*Math.cos(a)*span,r*Math.sin(a)*span))continue
   shape(root,boulder,i%2?0x8f8887:0xaf9994,r*Math.cos(a),-.62,r*Math.sin(a),w,w*.78,w*.86)
  }
 }
 if(id==='lava'){
  for(let i=0;i<50;i++){
   const a=i*2.4,r=6+rnd()*4,x=r*Math.cos(a),z=r*Math.sin(a)
   if(nearHome(x,z)||height(id,x,z,seed)<-.2)continue
   const g=at(x,z)
   for(let j=-1;j<=1;j++)basalt(g,j*.42,height(id,x+j*.42,z,seed)-g.position.y,.1*(j%2),.4,.62+rnd()*.98,i*3+j)
  }
  oval(root,0xffb326,0,4.91,-2,1.4,1.16,1.4)
 }
 if(id==='desert'){
  for(const [x,z,w] of [[-5,-4,4],[4,-5,3.4],[7,-1,2]] as const){
   const g=at(x,z,true)
   pyramid(g,w)
  }
 }
 if(id==='squirrel'){
  const g=at(0,-1,true)
  const trunk=ancientTrunk(root,1.5,-1.2,5)
  trunk.position.copy(g.position)
  for(let i=0;i<11;i++){
   const a=i*2.4,r=2.65-i*.18
   const branch=group(g)
   branch.rotation.y=a
   shape(branch,pillar,0x9c542e,1.33,3,0,.42,3,.46).rotation.z=-.96
   // Each bough carries a cloud of leaf pads, sunlit on top and deeper below.
   // The land is stretched sideways, so the pads are tall here to look round.
   const y=4+i*.31,tone=[[0xcf6a35,0xe58a42,0xf0a352],[0xdb9a3c,0xefb551,0xf6cb70],[0xb5492f,0xcc5f3b,0xdd7a4b]][i%3]!
   for(let j=0;j<8;j++){
    const turn=j*2.4+i,low=j<3,top=j>5,out=top?.38:low?.92:1.12
    const w=(low?.68:top?.8:.74)+.07*Math.sin(j*5+i)
    oval(branch,tone[low?0:top?2:1]!,r+out*Math.cos(turn),y+(low?-.2:top?1.05:.38)+.16*Math.sin(j*3+i),out*Math.sin(turn),w,w*1.85,w)
   }
  }
  trunkStair(g,0)
 }
 for(let i=0;i<155;i++){
  const x=rnd()*22-11,z=rnd()*22-11
  const y=height(id,x,z,seed)
  if(y<.07||nearHome(x,z))continue
  const w=.6+rnd()*.82
  if(id==='ice'&&i%3===0){
   const g=at(x,z)
   for(let j=-1;j<=1;j++)
    shape(g,cone,j?0x79d0fc:0xbcf4ff,.4*j,.55*w,0,.52,1.8*w+rnd()*1.9,.51).rotation.z=-j*.26
  }
  if(id==='deep'){
   const g=at(x,z)
   const c=[0xff7577,0xbb6bec,0x46e5dd,0xfdb15a][i%4]!
   for(let j=-2;j<=2;j++)oval(g,c,j*.155,w*.36,Math.cos(j)*.19,.096,w*(.38+rnd()*.39),.11).rotation.z=-j*.27
  }
  if(id==='squirrel'&&Math.hypot(x,z)>5&&i%3===0){
   const g=at(x,z)
   oval(g,0xf7cf92,0,.32,0,.39,.61,.39)
   oval(g,0x884325,0,.74,0,.49,.24,.49)
   shape(g,pillar,0x633827,0,1,0,.075,.22,.075)
  }
 }
 // The trunk is one welded skin with painted bark, so it stays out of the batch.
 const skin=root.children.filter(o=>o.userData.skin)
 batch(root,true)
 for(const o of skin)root.add(o)
}
