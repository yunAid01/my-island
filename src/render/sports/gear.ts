import * as T from 'three'
import type {Sport} from '../../world/sports/courts.ts'
import {ballSize} from '../../world/sports/flight.ts'
import {joiner} from '../parts/house-kit.ts'

const skins={
 tennis:(x:number,y:number,z:number)=>Math.abs(z-.55*(x*x-y*y))<.12?0xfdfbe6:0xd6ea4a,
 hoops:(x:number,y:number,z:number)=>Math.abs(x)<.055||Math.abs(y)<.055||Math.abs(Math.abs(x)-.62)<.05?0x4d2b20:0xe98138,
 futsal:(x:number,y:number,z:number)=>{
  // Dark patches on the twelve corners of an icosahedron.
  const g=1.618,l=Math.hypot(1,g);let near=-1
  for(const a of [-1,1])for(const b of [-1,1])for(const [p,q,r] of [[0,a,b*g],[a,b*g,0],[b*g,0,a]] as const)near=Math.max(near,(x*p+y*q+z*r)/l)
  return near>.925?0x33424d:near>.905?0xc9d2d2:0xfffdf4
 }
}
/** A ball whose seams and patches are painted on, so its roll can be seen. */
export function ball(sport:Sport){
 const g=new T.IcosahedronGeometry(1,sport==='futsal'?7:6),p=g.getAttribute('position'),rgb:number[]=[],ink=new T.Color()
 for(let i=0;i<p.count;i++){ink.setHex(skins[sport](p.getX(i),p.getY(i),p.getZ(i)));rgb.push(ink.r,ink.g,ink.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('normal',p.clone())
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:sport==='tennis'?.95:.62}));m.name='court-ball-'+sport
 m.scale.setScalar(ballSize[sport]);m.castShadow=true;return m
}
/** Held at the handle's end; the head points along -y, away from the hand. */
export function racket(color:number){
 const k=joiner(1303),root=new T.Group(),hoop=new T.TorusGeometry(.2,.022,7,26).scale(1,1.28,1)
 k.pole(0x5b3a2c,0,-.06,0,.027,.26);k.pole(0xfff4dc,0,-.2,0,.02,.06);k.pole(color,0,-.29,0,.017,.16)
 k.put(hoop,color,0,-.6,0);hoop.dispose()
 for(const s of [-1,1])k.box(color,s*.05,-.365,0,.02,.13,.025,{rz:s*.5})
 for(let i=-4;i<=4;i++){const u=i*.042,h=Math.sqrt(Math.max(0,1-(u/.2)**2));k.box(0xfffbea,u,-.6,0,.006,.5*h,.006);k.box(0xfffbea,0,-.6+u*1.25,0,.39*h,.006,.006)}
 const m=k.bake('court-racket');root.add(m);return root
}
/** A soft ring on the floor where a high ball will come down. */
export function landing(){
 const m=new T.Mesh(new T.RingGeometry(.8,1,36).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xfff2a6,transparent:true,opacity:.8,depthWrite:false}))
 m.name='court-landing';m.visible=false;return m
}
