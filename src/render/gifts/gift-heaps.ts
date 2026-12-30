import * as T from 'three'
import {joiner} from '../parts/house-kit.ts'
import {pickedProduce} from '../farming/crops.ts'
import type {BarrelKind} from '../../world/gifts/gift-store.js'

// What peeks over the rim once somebody has left a gift inside.
type At=readonly [x:number,y:number,z:number,rx:number,ry:number,rz:number,size:number]
function fishTails(root:T.Group){
 const k=joiner(31)
 for(const [x,z,ry,rz,c,belly] of [[-.2,.06,.3,.32,0x4f9cc0,0xdff1f2],[.17,-.1,-.7,-.3,0xe88b5b,0xffe9cf],[.05,.22,1.9,.24,0x7fae6a,0xf0f3d2]] as const)
  k.within(x,.44,z,{ry,rz},()=>{
   // Body dives into the water; only the narrowing back and the tail show.
   const body=new T.LatheGeometry([[.115,-.12],[.105,0],[.075,.13],[.04,.23],[.034,.27]].map(([r,h])=>new T.Vector2(r!,h!)),18)
   body.scale(1,1,.58);k.put(body,c,0,0,0,undefined,0,p=>p.x<-.03?1.3:.92+.1*Math.sin(p.y*70));body.dispose()
   const fin=new T.Shape();fin.moveTo(-.03,0);fin.quadraticCurveTo(-.08,.1,-.17,.19);fin.quadraticCurveTo(-.06,.185,0,.12);fin.quadraticCurveTo(.06,.185,.17,.19);fin.quadraticCurveTo(.08,.1,.03,0)
   const tail=new T.ExtrudeGeometry(fin,{depth:.014,bevelEnabled:true,bevelSize:.007,bevelThickness:.007,bevelSegments:2,curveSegments:8})
   k.put(tail,c,0,.255,-.007,undefined,0,p=>.82+Math.abs(p.x)*2.4);tail.dispose()
   k.box(belly,-.093,.02,0,.018,.17,.045,{rz:.2})
  })
 root.add(k.bake('gift-fish'))
}
function produce(root:T.Group,list:readonly (readonly [crop:number,at:At])[]){
 for(const [crop,[x,y,z,rx,ry,rz,size]] of list){
  const one=new T.Group();one.position.set(x,y,z);one.rotation.set(rx,ry,rz);one.scale.setScalar(size);pickedProduce(one,crop);root.add(one)
 }
}
function fieldFinds(root:T.Group){
 const k=joiner(47)
 for(const [x,z,rx,rz,s] of [[-.2,.08,.1,.24,1],[.02,.2,.34,-.05,.82],[-.05,-.16,-.25,.1,1.08]] as const)k.within(x,.42,z,{rx,rz},()=>{
  const stalk=new T.LatheGeometry([[.05,-.08],[.042,.04],[.05,.13]].map(([r,h])=>new T.Vector2(r!*s,h!*s)),14);k.put(stalk,0xf6e7cb);stalk.dispose()
  const cap=new T.LatheGeometry([[.03,.12],[.12,.115],[.165,.13],[.15,.2],[.095,.255],[0,.275]].map(([r,h])=>new T.Vector2(r!*s,h!*s)),22)
  k.put(cap,0xc9553f,0,0,0,undefined,0,p=>p.y<.128*s?1.7:1);cap.dispose()
  for(const [a,r,h] of [[.4,.1,.243],[2.3,.115,.226],[4.1,.095,.245],[5.4,.13,.21],[0,0,.272]] as const)k.ball(0xfff3dc,Math.cos(a)*r*s,h*s,Math.sin(a)*r*s,.024*s,.01*s,.024*s,{rx:Math.sin(a)*r*5,rz:-Math.cos(a)*r*5})
 })
 for(const [x,z,rz,rx,c] of [[.2,.04,-.26,.06,0xffffff],[.25,-.14,-.36,-.2,0xf7b4c9],[.12,-.24,-.12,-.32,0xffe08a],[.16,.2,-.2,.32,0xc3b0ec]] as const)k.within(x,.36,z,{rx,rz},()=>{
  k.tube(0x6a9b4c,.012,[[0,-.05,0],[.012,.12,0],[0,.29,0]])
  k.within(0,.3,0,{rx:.42},()=>{
   for(let i=0;i<9;i++){const a=i/9*Math.PI*2;k.ball(c,Math.cos(a)*.067,.004,Math.sin(a)*.067,.05,.011,.024,{ry:-a,rz:.18})}
   k.ball(0xf1b335,0,.014,0,.036,.024,.036)
  })
 })
 root.add(k.bake('gift-field'))
}
export function giftHeap(kind:BarrelKind){
 const root=new T.Group();root.name='gift-heap-'+kind
 if(kind==='fishtub')fishTails(root)
 else if(kind==='fieldbasket')fieldFinds(root)
 else if(kind==='fruitcrate')produce(root,[[4,[-.32,.52,.13,.1,.4,.1,1.05]],[5,[-.02,.52,.17,0,1,0,1]],[6,[.29,.52,.12,0,2,-.12,1.05]],[5,[-.3,.52,-.17,0,3,0,1]],[4,[.02,.53,-.13,-.1,1.7,0,1.05]],[6,[.32,.52,-.17,0,.6,0,1]],[4,[.13,.7,.02,0,2.2,.16,.95]],[5,[-.15,.69,.01,0,.4,0,.95]]])
 else produce(root,[[2,[.12,.86,-.1,.06,.5,-.12,1.02]],[0,[-.21,.95,.02,-.1,0,.34,.95]],[0,[-.13,.94,-.2,-.35,1.1,.2,.9]],[1,[-.05,.86,.22,.2,.7,0,.9]],[1,[.2,.87,.2,0,2.1,0,.85]]])
 return root
}
