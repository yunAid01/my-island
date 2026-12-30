import * as T from 'three'
import {walkingHosts} from '../residents/botta/botta.ts'
import {brass,hoop,turned,railJoiner} from './parts.ts'

const stripe=[0x2f4f86,0xf3ead6]
// The engine driver is 조다현 of 보따, borrowed whole from the promenade so the
// face and costume stay the villager's own. Only the cap and scarf are new.
export function engineDriver(){
 const nursery=new T.Scene(),host=walkingHosts(nursery).find(h=>h.root.name==='stroll-peace')!,root=new T.Group(),k=railJoiner(97)
 root.name='engine-driver';root.add(host.root)
 k.within(0,2.08,-.05,{rx:-.2},()=>{
  // Striped crown in gathered panels, a brass-buttoned band and a peak.
  for(let i=0;i<24;i++){const g=new T.SphereGeometry(1,3,8,i*Math.PI/12,Math.PI/12+.004,0,Math.PI*.5);g.scale(.53,.34,.49);k.put(g,stripe[i%2]!,0,.13,0,undefined,0);g.dispose()}
  turned(k,0x243d69,0,-.02,0,[[.5,0],[.535,.02],[.535,.16],[.5,.18]],36);k.ball(0x243d69,0,.48,0,.05,.035)
  const peak=new T.Shape();peak.absarc(0,0,.52,Math.PI*1.13,Math.PI*1.87,false);peak.quadraticCurveTo(0,-1.06,-.475,-.21);peak.closePath()
  const g=new T.ExtrudeGeometry(peak,{depth:.035,bevelEnabled:false,curveSegments:16});g.rotateX(-Math.PI/2);k.put(g,0x243d69,0,-.005,.04,{rx:.16},0);g.dispose()
  hoop(k,brass,0,.075,.535,.06,.014);k.ball(brass,0,.075,.54,.035)
 })
 // A red neckerchief knotted to one side.
 const scarf=new T.TorusGeometry(.235,.07,8,24);scarf.rotateX(Math.PI/2);scarf.scale(1.05,1,.86);k.put(scarf,0xd8503f,0,1.09,.03);scarf.dispose()
 k.ball(0xd8503f,.2,1.06,.22,.065);k.box(0xd8503f,.25,.93,.26,.1,.25,.035,{rz:.25,rx:-.1});k.box(0xc24435,.15,.95,.28,.09,.2,.035,{rz:-.2,rx:-.1})
 host.body.add(k.bake('driver-cap'))
 // `greet` rises to 1 at a platform: a lean to the window and a grin.
 return {root,tick(t:number,moving:number,greet=0){
  host.body.position.y=Math.abs(Math.sin(t*6.8))*.012*moving
  host.body.rotation.set(0,.12*Math.sin(t*.5)+greet*.16*Math.sin(t*4.4),.02*Math.sin(t*3.1)*moving+greet*.05*Math.sin(t*4.4));host.emote(greet>.4)
 }}
}
export type Driver=ReturnType<typeof engineDriver>
