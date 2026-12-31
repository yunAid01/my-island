import * as T from 'three'
import {litter} from './litter.ts'
import {strikeSound} from './strike-sound.ts'
type Spot={x:number,y:number,z:number}
/** `gift` picks the colour of the parcel; leave it out when there are only coins. */
export type Spoil={coins:number,gift?:number}
type Piece={x:number,y:number,z:number,vx:number,vy:number,vz:number,spin:number,turn:number,flat:number,rest:boolean,gift:boolean,lean?:T.Quaternion,
 /** In a pet's mouth since `at`; on its way to the hunter since `home`. */
 held?:{at:number,mouth:()=>Spot|undefined},home?:number}
type Heap={pieces:Piece[],born:number,spoil:Spoil}
const most=8,heaps=6,gravity=13,half=.05,fly=.38,ready=.9,scooping=.2,patience=9
const gold=new T.Color(0xffc22e),colors=[0xeb5343,0x379dad,0x9568d4].map(c=>new T.Color(c)),ribbon=new T.Color(0xffdf84)
/** What a beaten monster leaves: coins and now and then a parcel that hop out of it, bounce, lie still
 *  and are fetched by the pets, or fly to the hunter when there is no pet. It only shows a reward that is already in the bag, so none can be lost. */
export function spoils(scene:T.Object3D,floor:(x:number,z:number,y:number)=>number|null){
 const round=new T.CylinderGeometry(.21,.21,half*2,14),cube=new T.BoxGeometry(.46,.42,.42),shine=()=>new T.MeshLambertMaterial({color:0xffffff,emissive:0x6e4a00})
 const coins=new T.InstancedMesh(round,shine(),most*heaps),boxes=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),heaps*2),one=new T.Object3D(),up=new T.Vector3(),all:Heap[]=[]
 for(const m of [coins,boxes]){m.name='spoils';m.frustumCulled=false;m.count=0;m.visible=false}
 for(let i=0;i<most*heaps;i++)coins.setColorAt(i,gold)
 for(let i=0;i<heaps*2;i++)boxes.setColorAt(i,ribbon)
 scene.add(coins,boxes)
 let last=0,rung=-1,missed=0
 const drop=(h:Heap)=>all.splice(all.indexOf(h),1),ring=(t:number)=>{if(Math.abs(t-rung)>.07){rung=t;strikeSound('coin')}}
 const pieces=()=>all.flatMap(h=>h.pieces)
 litter.lying=t=>all.filter(h=>t-h.born>=ready).flatMap(h=>h.pieces.filter(p=>p.rest&&!p.held&&p.home===undefined))
 litter.scoop=(piece,mouth,t)=>{const p=piece as Piece;if(!p.held&&p.home===undefined){p.held={at:t,mouth};ring(t)}}
 litter.deliver=t=>{let i=0;for(const p of pieces())if(p.held&&p.home===undefined)p.home=t+.05*i++}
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
  drop(at:Spot,spoil:Spoil,t:number){
   if(all.length>=heaps)drop(all[0]!)
   const n=Math.min(most,Math.max(1,spoil.coins)),pieces:Piece[]=[]
   for(let i=0;i<n+(spoil.gift===undefined?0:1);i++){
    const a=i*2.4+t%6,out=1.7+.45*(i%3),gift=i===n
    pieces.push({x:at.x,y:at.y+.7,z:at.z,vx:gift?1.3:Math.sin(a)*out,vy:gift?5.6:4.6+.5*(i%4),vz:gift?.4:Math.cos(a)*out,spin:gift?3:9+i%3*3,turn:a,flat:0,rest:false,gift})
   }
   all.push({pieces,born:t,spoil})
  },
  tick(t:number,you:Spot|undefined){
   const dt=Math.min(.3,Math.max(0,t-last)),steps=Math.max(1,Math.ceil(dt/.04));last=t
   // Counted in frames, not in seconds, so that a slow phone is not taken for a hunter without pets.
   missed=litter.watched||!litter.lying!(t).length?0:missed+1;litter.watched=false
   let c=0,b=0
   for(const h of [...all]){
    const age=t-h.born,alone=missed>12
    h.pieces.forEach((p,i)=>{if(p.home===undefined&&(p.held?t-p.held.at>patience||!p.held.mouth():alone||age>patience*2)){p.home=t+.05*i;if(!i)ring(t)}})
    h.pieces=h.pieces.filter(p=>p.home===undefined||t<p.home+fly)
    if(!h.pieces.length||age>45||age<0){drop(h);continue}
    for(const p of h.pieces){
     let size=1
     if(p.held&&!(p.home!==undefined&&t>=p.home)){
      const to=p.held.mouth(),u=Math.min(1,(t-p.held.at)/scooping)
      if(to){const k=u<1?1-(1-u)**2:1;p.x+=(to.x-p.x)*k;p.z+=(to.z-p.z)*k;p.y+=(to.y-p.y)*k}
      // Coins vanish into the mouth, a parcel is carried in it.
      size=p.gift?1-.45*u:1-u;p.lean=undefined
     }else if(p.home===undefined||t<p.home)for(let i=0;i<steps;i++)settle(p,dt/steps)
     if(p.rest)p.flat=Math.min(1,p.flat+dt*7)
     one.position.set(p.x,p.y,p.z)
     if(p.home!==undefined&&t>=p.home&&you){const u=(t-p.home)/fly;one.position.lerp(you as T.Vector3,u*u).y+=.75*u*u+3*u*(1-u);size=(p.held&&p.gift?.55:1)*(1-.6*u*u)}
     if(size<=.02)continue
     one.scale.setScalar(size);one.rotation.set(p.gift?0:Math.PI/2*(1-p.flat),p.turn,0,'YXZ');if(p.lean)one.quaternion.premultiply(p.lean)
     one.updateMatrix()
     if(!p.gift){coins.setMatrixAt(c++,one.matrix);continue}
     boxes.setColorAt(b,colors[h.spoil.gift!]??gold);boxes.setMatrixAt(b++,one.matrix)
     one.scale.set(one.scale.x*.3,one.scale.y*1.04,one.scale.z*1.04);one.updateMatrix();boxes.setColorAt(b,ribbon);boxes.setMatrixAt(b++,one.matrix)
    }
   }
   coins.count=c;boxes.count=b;coins.visible=c>0;boxes.visible=b>0
   if(c)coins.instanceMatrix.needsUpdate=true
   if(b){boxes.instanceMatrix.needsUpdate=true;boxes.instanceColor!.needsUpdate=true}
  },
  /** Leaving the island: what still lies there was paid long ago. */
  clear(){all.length=0;coins.visible=boxes.visible=false},
  lying:()=>all.length
 }
}
/** A handful for a small reward, a pile for a big one. */
export const coinsFor=(miles:number)=>Math.min(most,Math.max(2,Math.round(miles/9)))
