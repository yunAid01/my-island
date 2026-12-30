import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {fields} from '../../world/farming/fields.ts'
import {farmyards,fieldRail,fieldRails,orchardArch,orchardGates,orchardGround,orchardHedges} from '../../world/farming/growing-grounds.ts'
import {finishBake} from '../highland/park/materials.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {wallSign} from '../shops/shop-room.ts'
import {group} from '../pets/toys.ts'

const oak=0x9d653b,plank=0xc78a55,cream=0xfff0cf,leaf=[0x7fb560,0x75aa58] as const,{PI,cos,sin}=Math
const fruit=[0xe8483f,0xf59a35,0xf2d04a,0x8a4fa0],board=['#fff1cc','#ae7a46','#704527']

// Every field shows its name on the back rail, clear of the windmill's sails.
const boards=fields.map((f,i)=>[f.x-(i?.3:2),f.z+fieldRail.back,f.name] as const)

function hedges(green:Joiner){
 const block=new RoundedBoxGeometry(1,1,1,2,.12)
 for(const [x,z,u,v] of orchardHedges){
  const long=Math.hypot(u-x,v-z),n=Math.max(1,Math.round(long/1.45)),step=long/n
  green.within((x+u)/2,0,(z+v)/2,{ry:u===x?PI/2:0},()=>{
   for(let i=0;i<n;i++)green.put(block.clone().scale(step+.03,.8,.56),leaf[i%2]!,(i+.5)*step-long/2,.38,0,undefined,.03)
   // A clipped cube ends every run, at a gate and at a corner alike.
   for(const s of [-1,1])green.put(block.clone().scale(.7,1.02,.7),leaf[1],s*long/2,.49,0,undefined,.02)
  })
 }
 block.dispose()
}
function arch(k:Joiner,green:Joiner){
 const {x,z,half}=orchardArch
 for(const s of [-1,1]){
  const v=z+s*half
  k.box(0xd2c6b2,x,.16,v,.46,.4,.46);k.box(oak,x,1.5,v,.24,2.5,.24);k.box(cream,x,2.74,v,.34,.1,.34)
 }
 for(const u of [-.09,.09])k.tube(oak,.07,Array.from({length:9},(_,i):[number,number,number]=>{const a=PI*i/8;return [x+u,2.76+half*.6*sin(a),z-half*cos(a)]}),7)
 k.box(oak,x,2.72,z,.13,.13,half*2);k.box(oak,x,2.32,z,.1,.66,1.86)
 for(const v of [-.75,.75])k.box(oak,x,2.64,z+v,.05,.12,.09)
 // Leaves over the bow, with one of each fruit colour in turn.
 for(let i=0;i<=16;i++){
  const a=PI*(i+.6)/17.2,h=2.88+half*.6*sin(a),v=z-half*cos(a)
  green.ball(leaf[i%2]!,x,h,v,.22,.17,.19)
  if(i%2===0)for(const e of [-1,1])k.ball(fruit[i/2%4]!,x+e*.2,h-.02,v,.085)
 }
}
// Two capped posts mark each of the smaller ways in.
function gates(k:Joiner){
 for(const [x,z,turn] of orchardGates)for(const s of [-1,1]){
  const a=x+(turn?0:s*1.2),b=z+(turn?s*1.2:0)
  k.box(oak,a,.78,b,.2,1.56,.2);k.box(cream,a,1.6,b,.29,.09,.29);k.ball(fruit[0]!,a,1.74,b,.12)
 }
}
function rails(k:Joiner){
 for(const [x,z,u,v] of fieldRails){
  const long=Math.hypot(u-x,v-z),n=Math.round(long/1.15),step=long/n
  k.within((x+u)/2,0,(z+v)/2,{ry:u===x?PI/2:0},()=>{
   for(const y of [.3,.64])k.box(plank,0,y,0,long,.13,.08)
   for(let i=0;i<=n;i++){k.box(oak,i*step-long/2,.44,0,.16,.94,.16);k.box(cream,i*step-long/2,.93,0,.21,.08,.21)}
  })
 }
}
// The straw man of the western field looks over the beds from the back rail.
function scarecrow(k:Joiner){
 const f=fields[2],x=f.x+2.1,z=f.z+fieldRail.back+.02
 k.pole(oak,x,1.05,z,.06,2.1);k.pole(oak,x,1.5,z,.045,1.5,{rz:PI/2})
 k.box(0x4d86b8,x,1.38,z,.56,.66,.32,undefined,.08);k.box(0x4d86b8,x,1.53,z,1.16,.24,.24,undefined,.06)
 for(const s of [-1,1]){k.cone(0xf0cf74,x+s*.66,1.53,z,.12,.24,{rz:s*PI/2});k.box(0xf5c84c,x+s*.14,1.36,z+.17,.07,.5,.02)}
 k.ball(0xf3d99a,x,1.98,z,.25);k.pole(0xd9a748,x,2.13,z,.4,.05);k.cone(0xe3b557,x,2.3,z,.25,.36);k.pole(0xd0523f,x,2.18,z,.245,.07)
 for(const s of [-1,1])k.ball(0x4a3426,x+s*.09,2.01,z+.225,.032);k.cone(0xee8a3c,x,1.95,z+.28,.04,.14,{rx:PI/2})
}
type Tint=(x:number,z:number)=>readonly [number,number,number,number]
// Paint on the grass itself: flat, see-through at its rim, nothing to trip on.
function carpet(at:number[],rgba:number[],x0:number,z0:number,x1:number,z1:number,step:number,tint:Tint){
 const nx=Math.max(1,Math.round((x1-x0)/step)),nz=Math.max(1,Math.round((z1-z0)/step))
 const corner=(i:number,j:number)=>{const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz;at.push(x,.012,z);rgba.push(...tint(x,z))}
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]] as const)corner(i+a,j+b)
}
function ground(){
 const at:number[]=[],rgba:number[]=[],{left,right,back,front,road,kerb}=orchardGround,n=12
 // Mowing stripes between the hedges, cut short where the lane passes.
 for(let i=0;i<n;i++){
  const a=left+(right-left)*i/n,b=left+(right-left)*(i+1)/n,tone=i%2?[1,1,.45,.36] as const:[.08,.36,.08,.34] as const
  for(const [z0,z1,end] of [[back,kerb,road],[kerb,front,right]] as const)if(a<end)carpet(at,rgba,a,z0,Math.min(b,end),z1,4,()=>tone)
 }
 // Rounded corners and a wandering rim, then furrow shades along the rows.
 const earth:Tint=(u,v)=>{
  const rim=Math.max(...farmyards.map(({x,z,w,d})=>2.2-Math.hypot(Math.max(0,Math.abs(u-x)-w+2.2),Math.max(0,Math.abs(v-z)-d+2.2))))-.45-.3*sin(u*1.3+v*.4)-.22*sin(v*1.9-u*.5)
  const shade=.9+.07*sin(v*PI)+.05*sin(u*.9+v*1.7);return [.6*shade,.36*shade,.16*shade,.8*T.MathUtils.smoothstep(rim,-.1,.45)]
 }
 const [west,mill,pond]=farmyards
 carpet(at,rgba,west.x-west.w,mill.z-mill.d,mill.x+mill.w,west.z+west.d,.5,earth)
 carpet(at,rgba,pond.x-pond.w,pond.z-pond.d,pond.x+pond.w,pond.z+pond.d,.5,earth)
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(at,3)).setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 g.computeVertexNormals();g.userData.ownGeometry=true
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 m.name='growing-ground';m.receiveShadow=true;m.userData.ownGeometry=true;return m
}
export function growingGrounds(root:T.Group){
 const k=joiner(1009),green=joiner(1013)
 hedges(green);arch(k,green);gates(k);rails(k);scarecrow(k)
 for(const [x,z] of boards){for(const s of [-1,1])k.box(oak,x+s*.6,.95,z,.11,1.1,.11);k.box(oak,x,1.45,z,1.56,.66,.09)}
 root.add(k.bake('growing-wood'),finishBake(green,'orchard-hedge','leaf',.95),ground())
 const sign=(text:string,w:number,h:number,x:number,y:number,z:number,ry:number)=>{const g=group(root,x,y,z);g.rotation.y=ry;wallSign(g,text,w,h,0,0,.056,board)}
 for(const s of [-1,1])sign('꾸익 과수원',1.72,.54,orchardArch.x,2.32,orchardArch.z,s*PI/2)
 for(const [x,z,name] of boards)for(const s of [0,PI])sign(name,1.42,.54,x,1.45,z,s)
}
