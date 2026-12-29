import * as T from 'three'
import {strikeSound} from './strike-sound.ts'
type Spot={x:number,y:number,z:number}
/** `gift` picks the colour of the parcel; leave it out when there are only coins. */
export type Spoil={coins:number,gift?:number}
type Piece={x:number,y:number,z:number,vx:number,vy:number,vz:number,spin:number,turn:number,flat:number,rest:boolean,gift:boolean,lean?:T.Quaternion}
type Heap={pieces:Piece[],born:number,picked:number,spoil:Spoil,done:()=>void}
const most=8,heaps=4,gravity=13,half=.05,fly=.3,ready=1.5
const gold=new T.Color(0xffc22e),colors=[0xeb5343,0x379dad,0x9568d4].map(c=>new T.Color(c)),ribbon=new T.Color(0xffdf84)
/** What a beaten monster leaves: coins and now and then a parcel that hop out of it, bounce, lie still
 *  and jump to whoever comes close. It only shows a reward that is already in the bag, so none can be lost. */
export function spoils(scene:T.Object3D,floor:(x:number,z:number,y:number)=>number|null){
 const round=new T.CylinderGeometry(.21,.21,half*2,14),cube=new T.BoxGeometry(.46,.42,.42),shine=()=>new T.MeshLambertMaterial({color:0xffffff,emissive:0x6e4a00})
 const coins=new T.InstancedMesh(round,shine(),most*heaps),boxes=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),heaps*2),one=new T.Object3D(),up=new T.Vector3(),all:Heap[]=[]
 for(const m of [coins,boxes]){m.name='spoils';m.frustumCulled=false;m.count=0;m.visible=false}
 for(let i=0;i<most*heaps;i++)coins.setColorAt(i,gold)
 for(let i=0;i<heaps*2;i++)boxes.setColorAt(i,ribbon)
 scene.add(coins,boxes)
 let last=0
 function take(h:Heap){all.splice(all.indexOf(h),1);h.done()}
 function settle(p:Piece,dt:number){
  if(p.rest)return
  const low=p.gift?.21:half,x=p.x+p.vx*dt,z=p.z+p.vz*dt,ground=floor(x,z,p.y)
  // Whatever would roll into the sea or a wall drops where it is.
  if(ground===null||ground>p.y+.5)p.vx=p.vz=0;else{p.x=x;p.z=z}
  p.vy-=gravity*dt;p.y+=p.vy*dt;p.turn+=p.spin*dt
  const base=(floor(p.x,p.z,p.y)??p.y-low)+low
  if(p.y>base)return
  p.y=base
  if(p.vy>0)return
  if(p.vy>-1.3){
   // Lies along the slope it stopped on.
   const h=(a:number,b:number)=>floor(p.x+a,p.z+b,p.y)??p.y-low
   up.set(h(-.2,0)-h(.2,0),.4,h(0,-.2)-h(0,.2)).normalize();p.lean=new T.Quaternion().setFromUnitVectors(T.Object3D.DEFAULT_UP,up)
   p.rest=true;return
  }
  p.vy*=-.42;p.vx*=.55;p.vz*=.55;p.spin*=.5
 }
 return {
  drop(at:Spot,spoil:Spoil,t:number,done:()=>void){
   if(all.length>=heaps)take(all[0]!)
   const n=Math.min(most,Math.max(1,spoil.coins)),pieces:Piece[]=[]
   for(let i=0;i<n+(spoil.gift===undefined?0:1);i++){
    const a=i*2.4+t%6,out=1.7+.45*(i%3),gift=i===n
    pieces.push({x:at.x,y:at.y+.7,z:at.z,vx:gift?1.3:Math.sin(a)*out,vy:gift?5.6:4.6+.5*(i%4),vz:gift?.4:Math.cos(a)*out,spin:gift?3:9+i%3*3,turn:a,flat:0,rest:false,gift})
   }
   all.push({pieces,born:t,picked:-1,spoil,done})
  },
  tick(t:number,you:Spot|undefined,range=2.6){
   const dt=Math.min(.05,Math.max(0,t-last));last=t
   let c=0,b=0
   for(const h of [...all]){
    const age=t-h.born
    if(h.picked<0&&you&&age>=ready&&h.pieces.some(p=>Math.hypot(p.x-you.x,p.z-you.z)<range&&Math.abs(p.y-you.y)<3)){h.picked=t;strikeSound('coin')}
    if(h.picked>=0&&t-h.picked>=fly+.04*h.pieces.length||age>45||age<0){take(h);continue}
    h.pieces.forEach((p,i)=>{
     const u=h.picked<0||!you?0:Math.min(1,Math.max(0,(t-h.picked-.04*i)/fly)),k=u*u
     if(!u)settle(p,dt)
     if(p.rest)p.flat=Math.min(1,p.flat+dt*7)
     one.position.set(p.x,p.y,p.z)
     if(u)one.position.lerp(you as T.Vector3,k).y+=.95*k+.9*u*(1-u)
     one.scale.setScalar(1-.75*k);one.rotation.set(p.gift?0:Math.PI/2*(1-p.flat),p.turn,0,'YXZ');if(p.lean)one.quaternion.premultiply(p.lean)
     if(!p.gift){one.updateMatrix();coins.setMatrixAt(c++,one.matrix);return}
     one.updateMatrix();boxes.setColorAt(b,colors[h.spoil.gift!]??gold);boxes.setMatrixAt(b++,one.matrix)
     one.scale.set(one.scale.x*.3,one.scale.y*1.04,one.scale.z*1.04);one.updateMatrix();boxes.setColorAt(b,ribbon);boxes.setMatrixAt(b++,one.matrix)
    })
   }
   coins.count=c;boxes.count=b;coins.visible=c>0;boxes.visible=b>0
   if(c)coins.instanceMatrix.needsUpdate=true
   if(b){boxes.instanceMatrix.needsUpdate=true;boxes.instanceColor!.needsUpdate=true}
  },
  /** Leaving the island: everything still on the ground counts as picked up. */
  clear(){for(const h of [...all])take(h);coins.visible=boxes.visible=false},
  lying:()=>all.length
 }
}
/** A handful for a small reward, a pile for a big one. */
export const coinsFor=(miles:number)=>Math.min(most,Math.max(2,Math.round(miles/9)))
