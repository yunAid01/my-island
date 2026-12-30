import * as T from 'three'
import {kit,soft} from '../city/city-kit.ts'
import {finish,made} from '../city/city-finish.ts'
import {campusGround,campusFountain} from '../../world/campus-pilot/layout.ts'
import {campusBearCourt} from '../../world/campus-pilot/walk.ts'
const green=0x50766b,patina=0x779587
function sculpture(k:ReturnType<typeof kit>,x:number,y:number,z:number,s:number,young:boolean){
 // Sculptural silhouette: revolved taper from broad feet to narrow shoulders,
 // soft side-swept arms, round bear muzzle and deliberate green bronze patina.
 const g=new T.LatheGeometry([[.2,0],[.50,.10],[.57,.40],[.53,.76],[.43,1.05],[.36,1.15]].map(([a,b])=>new T.Vector2(a!,b!-.58)),12)
 k.geo(g,green,x,y+.90*s,z,.81*s,1.28*s,.81*s);g.dispose()
 for(const side of [-1,1]){
  k.geo(soft,green,x+side*.32*s,y+.12*s,z+.09*s,.29*s,.23*s,.47*s)
  k.ball(patina,x+side*.38*s,y+.78*s,z+.12*s,.19*s,.47*s,.19*s,9)
  k.ball(green,x+side*.28*s,y+1.79*s,z,.14*s,.17*s,.13*s,9)
 }
 k.ball(patina,x,y+1.52*s,z,.40*s,.39*s,.36*s,12)
 k.ball(green,x,y+1.45*s,z+.30*s,.24*s,.17*s,.20*s,10)
 k.ball(0x3a5f53,x,y+1.50*s,z+.46*s,.075*s,.06*s,.06*s,8)
 for(const sgn of [-1,1])k.ball(0x304e45,x+sgn*.18*s,y+1.60*s,z+.28*s,.035*s,.05*s,.024*s,7)
 if(young)k.ball(patina,x,y+.47*s,z+.19*s,.32*s,.35*s,.17*s,10)
}
export function gardenLandmarks(root:T.Object3D){
 const k=kit(),b=campusBearCourt,y=campusGround(b.x,b.z)
 k.as(made.slabs).cyl(0xd9ccb4,b.x,y+.10,b.z,b.r+.08,.20,32)
 k.as(made.ashlar).geo(soft,0xbeb5a2,b.x,y+.37,b.z,2.6,.52,1.8)
 k.as(made.stone).box(0xe0d6c4,b.x,y+.64,b.z,2.38,.17,1.58)
 sculpture(k,b.x-.35,y+.72,b.z-.07,1.2,false);sculpture(k,b.x+.70,y+.72,b.z+.22,.65,true)
 root.add(k.mesh('campus-sculpture-floral-garden',finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.83}),false)))
 // A taller fountain jet and a fine mist ring read clearly above the basin.
 const f=campusFountain,g=new T.CylinderGeometry(.045,.14,2.35,9)
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xb7e3e7,transparent:true,opacity:.64,roughness:.25,depthWrite:false}))
 m.name='campus-fountain-jet';m.position.set(f.x,2.22,f.z);root.add(m)
 const spray=kit()
 for(let j=0;j<12;j++){const a=j*Math.PI/6
  for(let i=0;i<4;i++){const t=i/4;const r=.12+t*1.12
   spray.ball(0xd4eefe,f.x+Math.cos(a)*r,3.33-1.72*t*t,f.z+Math.sin(a)*r,.035,.095,.035,5)
  }
 }
 root.add(spray.mesh('campus-fountain-falling-droplets',new T.MeshStandardMaterial({vertexColors:true,roughness:.35,transparent:true,opacity:.71,depthWrite:false})))
}
