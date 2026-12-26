import * as T from 'three'
import {fireSeats,fireSite,fireYaw} from '../../world/homestead/campfire.ts'
import {railJoiner} from '../island-rail/parts.ts'

// A ring of river stones, crossed logs and three tongues of flame, with split
// log benches round it.
export function campfire(parent:T.Object3D,preview=false){
 const root=new T.Group(),k=railJoiner(401);root.name='north-campfire';root.position.set(fireSite.x,.03,fireSite.z);parent.add(root)
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;k.ball([0xb9ad9c,0xa59a8c,0xcbbfae][i%3]!,Math.cos(a)*1.08,.12,Math.sin(a)*1.08,.27,.2,.22,{ry:-a})}
 for(let i=0;i<5;i++){const a=i*Math.PI*.4;k.pole(0x7a4e33,Math.cos(a)*.3,.38,Math.sin(a)*.3,.09,1.05,{rx:Math.sin(a)*-.75,rz:Math.cos(a)*.75})}
 for(const p of fireSeats)k.within(p.x-fireSite.x,0,p.z-fireSite.z,{ry:preview?fireYaw(p):p.yaw},()=>{
  const log=new T.CylinderGeometry(.34,.34,1.9,16,1,false,Math.PI,Math.PI);log.rotateZ(Math.PI/2);k.put(log,0x855638,0,.48,0);log.dispose()
  k.box(0xe0b582,0,.47,0,1.86,.07,.66,undefined,.03)
  for(const s of [-1,1])k.box(0x6d452f,s*.6,.12,0,.22,.24,.6)
 })
 root.add(k.bake('campfire-wood'))
 const flame=new T.Shape();flame.moveTo(0,0);flame.bezierCurveTo(.42,.02,.46,.5,.2,.8);flame.bezierCurveTo(.12,.95,.1,1.1,.04,1.3);flame.bezierCurveTo(-.06,1,-.42,.82,-.4,.38);flame.bezierCurveTo(-.38,.12,-.2,0,0,0)
 const profile=flame.getPoints(10).filter(p=>p.x>=0).sort((a,b)=>a.y-b.y).map(p=>new T.Vector2(Math.max(.001,p.x),p.y)),g=new T.LatheGeometry(profile,14)
 const tongues=([[0xff7a2e,1,0,0],[0xffb53d,.72,.16,.12],[0xffe9a0,.45,-.08,.16]] as const).map(([color,size,x,z])=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color}));m.position.set(x,.3,z);m.scale.setScalar(size);root.add(m);return {m,size}})
 const warmth=preview?new T.PointLight(0xffb15a,0,9,1.7):undefined
 if(warmth){warmth.position.y=1.22;root.add(warmth)}
 if(preview)for(const {m} of tongues)m.visible=false
 return (t:number,active=!preview)=>{
  if(warmth)warmth.intensity=active?5.2+.45*Math.sin(t*5):0
  tongues.forEach(({m,size},i)=>{m.visible=active;if(!active)return;m.scale.set(size*(1+.08*Math.sin(t*7+i*2)),size*(1+.17*Math.sin(t*5.3+i)+.06*Math.sin(t*13)),size*(1+.08*Math.cos(t*6+i)));m.rotation.y=t*.8+i;m.rotation.z=.07*Math.sin(t*3+i)})
 }
}
