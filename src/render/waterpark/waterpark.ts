import * as T from 'three'
import {box,group,batch} from '../pets/toys.ts'
import {span,rise} from '../../world/harbor/harbor.ts'
import {swimWake} from '../sea/swim-wake.ts'
import {waterparkDeck as deck,waterparkGate as gate,waterparkPools as pools,waterparkClubGate,waterparkProps,waterparkPoolFloor} from '../../world/waterpark/waterpark.ts'
import {inRiver,lazyRiver,splashIsland} from '../../world/waterpark/waterpark-west.ts'
import {aqua,coral,cream,lifering,lounger,navy,poolClock,rail,slab,teal,umbrella,waterMaterial,wood} from './parts.ts'
import {cabin,gateSign,slide} from './main-pool.ts'
import {westFrame,westHalf,westWater} from './west.ts'
let swimmers:ReturnType<typeof swimWake>[]=[]
const pits=[...pools,lazyRiver,splashIsland]
export function waterparkView(parent:T.Object3D){
 const root=group(parent);root.scale.set(1/span,1/rise,1/span);root.name='seaside-waterpark'
 const dry=group(root)
 // Real columns extend all the way to the local seabed, under the deck.
 for(const x of [-41.2,-35,-29.2,-25.6,-20.2,-15.3,-10.8])for(const z of [104.1,109,114.5,118]){
  box(dry,0xa7a8a0,x,-4.21,z,.66,8.58,.66)
  box(dry,navy,x,-.23,z,.83,.27,.83)
 }
 for(const z of [deck.back+.22,deck.front-.22])box(dry,wood,(deck.left+deck.right)/2,deck.y-.36,z,deck.right-deck.left,.35,.38)
 const xs=[deck.left,...pits.flatMap(p=>[p.left,p.right]),deck.right].sort((a,b)=>a-b)
 const zs=[deck.back,...pits.flatMap(p=>[p.back,p.front]),deck.front].sort((a,b)=>a-b)
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
  const l=xs[i]!,r=xs[i+1]!,b=zs[j]!,f=zs[j+1]!,x=(l+r)/2,z=(b+f)/2
  if(!pools.some(p=>x>p.left&&x<p.right&&z>p.back&&z<p.front)&&!inRiver(x,z))slab(dry,l,r,b,f)
 }
 slab(dry,gate.left,gate.right,gate.back,gate.front)
 box(dry,wood,(gate.left+gate.right)/2,deck.y-.27,gate.back+.19,gate.right-gate.left,.22,.23)
 box(dry,wood,(gate.left+gate.right)/2,deck.y-.27,gate.front-.19,gate.right-gate.left,.22,.23)
 rail(dry,gate.left,gate.back+.035,gate.right,gate.back+.035);rail(dry,gate.left,gate.front-.035,gate.right,gate.front-.035)
 rail(dry,deck.right-.04,deck.back,deck.right-.04,gate.back)
 rail(dry,deck.right-.04,gate.front,deck.right-.04,deck.front)
 rail(dry,deck.left,deck.back,deck.right,deck.back)
 rail(dry,deck.left,deck.front,waterparkClubGate.left,deck.front)
 rail(dry,waterparkClubGate.right,deck.front,deck.right,deck.front)
 rail(dry,deck.left,deck.back,deck.left,lazyRiver.back)
 rail(dry,deck.left,lazyRiver.front,deck.left,deck.front)
 rail(dry,deck.left,lazyRiver.back,deck.left,lazyRiver.front,true)
 // Pool basin retaining walls: true support below the floor, no water over solid deck.
 for(const p of pools){
  const w=p.right-p.left,d=p.front-p.back,x=(p.left+p.right)/2,z=(p.back+p.front)/2
  box(dry,0x73a9b5,x,deck.y-p.depth-.13,z,w,.24,d)
  for(const xx of [p.left,p.right])box(dry,0xa5d7cd,xx,deck.y-p.depth/2-.01,z,.10,p.depth,d)
  for(const zz of [p.back,p.front])box(dry,0xa5d7cd,x,deck.y-p.depth/2-.01,zz,w,p.depth,.10)
 }
 lifering(dry,deck.right-.1,gate.back-.7)
 for(const [i,p] of waterparkProps.slice(0,3).entries()){
  const x=(p.left+p.right)/2,z=(p.back+p.front)/2
  lounger(dry,x,z,[teal,coral,aqua][i]!)
  umbrella(dry,x,z+.48,[cream,0xffc79c,0xa9dcd1][i]!)
 }
 cabin(dry);slide(dry);westHalf(dry)
 // Open gate header and lifeguard rack.
 for(const zz of [gate.back+.08,gate.front-.08])box(dry,navy,-10.63,deck.y+1.34,zz,.18,2.68,.18)
 box(dry,teal,-10.63,deck.y+2.64,(gate.back+gate.front)/2,.28,.30,gate.front-gate.back+.24)
 batch(dry);gateSign(root)
 // Ocean glass and nonplanar pool floors remain individual, lightweight meshes.
 const glass=new T.MeshPhysicalMaterial({color:0xaee8eb,transparent:true,opacity:.24,roughness:.2,metalness:0,depthWrite:false,side:T.DoubleSide})
 const panel=new T.Mesh(new T.BoxGeometry(.05,.89,lazyRiver.front-lazyRiver.back),glass)
 panel.position.set(deck.left,deck.y+.52,(lazyRiver.back+lazyRiver.front)/2);root.add(panel)
 for(const p of pools){
  const w=p.right-p.left,d=p.front-p.back,x=(p.left+p.right)/2,z=(p.back+p.front)/2
  const mesh=new T.PlaneGeometry(w,d,Math.ceil(w/.4),Math.ceil(d/.4));mesh.rotateX(-Math.PI/2);mesh.translate(x,0,z)
  const pos=mesh.attributes.position!,colors=new Float32Array(pos.count*3)
  for(let i=0;i<pos.count;i++){
   const xx=pos.getX(i),zz=pos.getZ(i)
   pos.setY(i,waterparkPoolFloor(p,xx,zz)-.025)
   const c=new T.Color((Math.round(xx*3)+Math.round(zz*3))%4===0?0x7ac7c9:0xb0e4d8);c.toArray(colors,i*3)
  }
  mesh.setAttribute('color',new T.BufferAttribute(colors,3));mesh.computeVertexNormals()
  root.add(new T.Mesh(mesh,new T.MeshStandardMaterial({vertexColors:true,roughness:.85})))
  const water=new T.Mesh(new T.PlaneGeometry(w,d),waterMaterial())
  water.rotation.x=-Math.PI/2;water.position.set(x,deck.y-.085,z);water.renderOrder=2;root.add(water)
 }
 const overflow=new T.Mesh(new T.PlaneGeometry(lazyRiver.front-lazyRiver.back,2.15),new T.MeshStandardMaterial({color:0x8bdcdf,transparent:true,opacity:.58,side:T.DoubleSide,depthWrite:false}))
 overflow.rotation.y=Math.PI/2;overflow.position.set(deck.left-.075,-.91,(lazyRiver.back+lazyRiver.front)/2);root.add(overflow)
 westWater(root)
 swimmers=Array.from({length:4},()=>swimWake(root))
}

export function waterparkFrame(t:number,people:readonly {x:number,y:number,z:number,visible?:boolean}[],seconds=t){
 poolClock.value=t
 westFrame(t,seconds)
 swimmers.forEach((fx,i)=>fx.update(t,people[i]))
}
