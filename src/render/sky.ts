import {skylineSite,skylineReserved} from '../world/skyline.ts'
import {waterfall} from './waterfall.ts'
import {skyFor} from './daylight.ts'
import * as T from 'three'
import {peaks,rim} from '../world/sky.ts'
import {span} from '../world/harbor.ts'
import {retreatSites,retreatReserved} from '../world/retreat-sites.ts'
import {mesa} from './mesa.ts'
import {batch,box,group,oval,shape} from './toys.ts'

export function skyGarden(parent:T.Object3D,seed:number){
 const time={value:0}
 const props=group(parent)
 const retreat=retreatSites('sky',seed),landmark=skylineSite('sky',seed)
 const trunk=new T.CylinderGeometry(.72,1,1,9)
 const stone=new T.DodecahedronGeometry(1,0)
 const hoop=new T.TorusGeometry(1,.085,8,48)
 let n=seed+123
 const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 for(const [x,z,r,h] of peaks){
  const phase=seed*2.4+x+z
  mesa(group(parent,x,h,z),r,phase)
  const g=group(props,x,h,z)
  const reserved=(u:number,v:number)=>retreatReserved(retreat,(x+u)*span,(z+v)*span)||
   skylineReserved(landmark,(x+u)*span,(z+v)*span,3)
  const temple=x===-1||h>4,falls=temple||x===-8
  for(let j=0;j<r*13;j++){
   const a=j*2.4,d=r*rim(a,phase)
   if((falls||x===7&&z===5)&&Math.sin(a)>0&&Math.abs(Math.cos(a))<.27)continue
   const edge=group(g,d*Math.cos(a),-.12,d*Math.sin(a))
   if(reserved(edge.position.x,edge.position.z))edge.removeFromParent()
   const w=.18+rand()*.37
   oval(edge,j%2?0x339465:0x79b944,0,0,0,w,w*.74,w)
   if(j%4===0){
    const len=3+rand()*8
    for(let k=0;k<len;k++)
     oval(edge,k%2?0x297b5a:0x539f43,.15*Math.sin(k),-.21*k,.1*Math.cos(k),.115,.195,.14)
   }
   const b=rand()*.72+.13
   if((b<.54&&x!==-1&&h<4)||(b<.43&&x===-1))continue
   const fx=b*d*Math.cos(a),fz=b*d*Math.sin(a)
   if(falls&&Math.abs(fx)<r*.155+.12&&fz>0||reserved(fx,fz))continue
   const dy=.12*Math.sin(1.6*fx+phase+Math.cos(2*fz))*Math.sin(2.3*fz)+.045*Math.cos(fx*5+fz)
   const flower=group(g,fx,.14-.13*b**4+dy*b,fz)
   for(let k=0;k<3;k++)
    oval(flower,j%3?0xffdf66:0xff817c,.12*Math.cos(k*2.1),.02,.12*Math.sin(k*2.1),.084)
  }
  for(let j=0;j<5;j++){
   const a=3.18+j*.73+rand()*.18
   const tree=group(g,r*.71*Math.cos(a),-.16,r*.71*Math.sin(a))
   // Build off-scene to keep the seeded foliage sequence unchanged.
   if(reserved(tree.position.x,tree.position.z))tree.removeFromParent()
   tree.scale.setScalar(.6+rand()*.57)
   tree.rotation.y=rand()*6.28
   if(x===-9||x===7&&z>0){
    shape(tree,trunk,0x774039,0,1.1,0,.19,2.3,.19)
    for(let k=0;k<8;k++){
     const d=k===7?0:.64
     oval(tree,k===7?0xffc7af:k%2?0xff8991:0xec6377,d*Math.cos(k*2.4),k===7?2.64:1.93+.33*rand(),d*Math.sin(k*2.4),.78,.7,.78)
    }
    continue
   }
   shape(tree,trunk,0x976040,0,1,0,.17,2.2,.17).rotation.z=.13
   for(let k=0;k<9;k++){
    const frond=group(tree,-.27,2,0)
    frond.rotation.y=k*2.4
    oval(frond,k%2?0x189767:0x77c448,.59,.07,0,.88,.13,.27).rotation.z=.47*Math.sin(k*4)
    if(k<3)oval(frond,0xff9032,.19,-.2,0,.16)
   }
  }
  if(temple){
   // Keep the central arch below the sight line from the harp terrace.
   const ruin=group(g,0,.065,x===-1?0:-.66)
   ruin.scale.setScalar(x===-1?.52:.62)
   for(let k=0;k<4;k++)box(ruin,0xf0d49e,0,k*.21,0,4.3-.38*k,.24,2.75-.36*k)
   for(const side of [-1,1]){
    const col=group(ruin,side*1.25,.8,0)
    shape(col,trunk,0xffedc2,0,1.45,0,.33,3,.33)
    for(const y of [.14,.39,2.55,2.82])box(col,0xe69933,0,y,0,.78,.16,.78)
    for(let j=0;j<4;j++)oval(col,0xfff7dc,side*(.55+j*.23),2.63+j*.4,0,.85,.17,.27).rotation.z=side*(.33+.14*j)
   }
   box(ruin,0x148c89,0,3.79,0,3.75,.32,.96)
   box(ruin,0xffbf3a,0,4.03,0,4,.18,1.1)
   shape(ruin,hoop,0xffb42a,0,4.64,0,.83,.83,.83)
   oval(ruin,0x26d6cc,0,4.65,0,.41)
   shape(ruin,trunk,0xf99a21,0,2.62,0,.7,1.45,.7)
   oval(ruin,0xffce42,0,3.27,0,.51,.44,.51)
   oval(ruin,0xffcc38,0,1.94,0,.88,.18,.88)
   oval(ruin,0xa45521,0,1.68,0,.21)
  }else if(x!==7||z!==5){
   // The landing island already has its own shore and water in fishingPool.
   oval(g,0x56ded7,0,.12,0,r*.51,.09,r*.48)
   for(let k=0;k<7;k++)oval(g,0xfff8dc,Math.cos(k)*r*.49,.22,Math.sin(k)*r*.48,.25,.2,.29)
  }
  if(falls){
   const width=r*.155
   // Clear even the irregular outermost part of the ledge.
   let end=0
   for(let i=-4;i<=4;i++){
    const a=Math.PI/2+.044*i
    end=Math.max(end,r*rim(a,phase)*Math.sin(a))
   }
   const river=waterfall(width,end+.06,h,time,!temple,skyFor(parent).tint)
   river.position.set(x,h,z)
   parent.add(river)
   for(let k=0;k<15;k++){
    const side=k%2?1:-1
    const u=side*width*(.98+.21*rand())
    const t=.18+.68*(k+rand())/15
    const v=t*r*rim(Math.atan2(t*r,u),phase)
    const size=.09+rand()*.11
    const dy=.12*Math.sin(1.6*u+phase+Math.cos(2*v))*Math.sin(2.3*v)+.045*Math.cos(u*5+v)
    shape(g,stone,0x82a58b,u,.106-.13*t**4+dy*t,v,size,size*.86,size*1.46).rotation.y=k
   }
  }
  if(x!==-1){
   for(let k=0;k<=22;k++){
    const t=.42+.42*k/22
    const y=2.9+(h-2.9)*t+.5*Math.sin(k*Math.PI/22)
    const step=group(props,-1+(x+1)*t,y,-1+(z+1)*t)
    step.rotation.y=-Math.atan2(z+1,x+1)
    oval(step,0xebfaff,0,-.22,0,.46,.34,.74+rand()*.16)
    box(step,k%4?0xffe7b6:0xf5b75d,0,.09,0,.18,.08,1)
   }
  }
 }
 batch(props)
 for(const obj of props.children)if(obj instanceof T.InstancedMesh)
  obj.userData.ownGeometry=obj.geometry===hoop||obj.geometry===trunk||obj.geometry===stone
 return (t:number)=>{time.value=t}
}
