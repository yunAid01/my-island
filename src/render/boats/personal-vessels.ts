import * as T from 'three'
import {buildHull,eased,hullLines,sheet,yard,type Lines,type V} from './boat-form.ts'
import {watercraftModel} from './watercraft-model.ts'
import {kayakModel,pedalModel,skiffModel,catamaranModel} from './personal-extra-vessels.ts'
import type {PersonalCraft} from '../../world/boats/personal-fleet.ts'
const cream=0xfff5de,teak=0xcf9b62,navy=0x274657,teal=0x378d90,coral=0xde7159,gold=0xefa950,steel=0xb9d8d8,glass=0x568994
type Yard=ReturnType<typeof yard>
function rail(y:Yard,points:V[],height=.44){
 for(const [x,h,z] of points)y.tube(steel,[[x,h,z],[x,h+height,z]],.026,5)
 y.tube(steel,points.map(([x,h,z]):V=>[x,h+height,z]),.025,6)
}
function helm(y:Yard,x:number,h:number,z:number){
 y.slab(cream,[x,h-.20,z],[.48,.4,.42],.08)
 y.slab(navy,[x,h+.04,z],[.4,.12,.32],.05)
 y.ring(teak,.19,.026,[x,h+.18,z-.18],[-.5,0,0])
 for(const a of [0,2.1,4.2])y.tube(gold,[[x,h+.18,z-.18],[x+Math.cos(a)*.18,h+.18+Math.sin(a)*.15,z-.18+Math.sin(a)*-.08]],.015,5)
}
function seat(y:Yard,x:number,h:number,z:number,w:number){
 y.slab(cream,[x,h-.16,z],[w,.32,.5],.06);y.slab(teal,[x,h+.06,z],[w,.13,.5],.055)
 y.slab(teal,[x,h+.27,z-.23],[w,.36,.13],.06)
}
function ring(y:Yard,at:V){
 y.ring((x,h)=>Math.cos(Math.atan2(h,x)*4)>.3?coral:cream,.23,.065,at)
}
function sailboat(){
 const root=new T.Group(),body=yard()
 const lines:Lines={length:5.2,beam:1.95,draft:.36,free:.44,sheer:.2,transom:.71,rake:.28},l=hullLines(lines)
 buildHull(body,lines,[[navy,()=>.06],[coral,()=>.13],[cream,l.rim]],cream,teak,0xa67548,.19,teal)
 seat(body,0,.44,-.66,1.5)
 helm(body,0,.78,.15);body.slab(navy,[0,-.08,-2.46],[.15,.72,.31],.05)
 const sail=(u:number,v:number):V=>[.27*Math.sin(v*Math.PI)*Math.sin((1-u)*Math.PI*.75),1.06+u*2.92,.58-(1-u)*2.5*v],boom=eased(sail,.6,-.8)
 body.tube(teak,[[0,.15,.60],[0,4.15,.60]],.065);body.tube(teak,[[0,1.02,.60],boom(0,1)].map(([x,,z]):V=>[x!,1.02,z!]),.042)
 body.put(sheet(24,18,boom),(x,h,z)=>h<1.28?teal:h>3.5?coral:cream)
 body.tube(steel,[[0,4.15,.60],[0,.80,2.56]],.014,5)
 for(const s of [-1,1])rail(body,[.12,.35,.65,.8].map(u=>[s*(l.half(u)-.08),l.rim(u),l.z(u,1)] as V),.26)
 ring(body,[.57,.9,-2.15]);body.launch(root,.65)
 root.name='personal-sailboat';return {root,seat:new T.Vector3(0,.16,-.62)}
}
function cruise(){
 const root=new T.Group(),body=yard(),windows=yard()
 const lines:Lines={length:8.6,beam:3.52,draft:.52,free:.79,sheer:.42,transom:.72,rake:.45},l=hullLines(lines)
 buildHull(body,lines,[[navy,()=>.08],[coral,()=>.20],[gold,()=>.27],[cream,l.rim]],cream,teak,0xad7b50,.5,navy,.07)
 // Rounded, stepped hull and open passenger aft deck; supported cabin and sunroof.
 body.slab(cream,[0,1.18,.64],[2.75,.96,4.2],.22)
 body.slab(teal,[0,1.73,.64],[2.86,.19,4.22],.09)
 body.slab(cream,[0,2.02,.98],[2.38,.55,2.96],.24)
 body.slab(navy,[0,2.35,1.0],[2.45,.16,3.06],.07)
 for(const s of [-1,1]){
  for(const z of [-.95,-.25,.45,1.15,1.86]){
   body.slab(gold,[s*1.38,1.3,z],[.065,.53,.56],.055)
   windows.slab(glass,[s*1.42,1.3,z],[.05,.42,.45],.045)
  }
  for(const z of [.02,.68,1.34,2.0])windows.slab(glass,[s*1.20,2.05,z],[.055,.34,.47],.045)
  for(const z of [-2.7,-2.03])seat(body,s*.83,.82,z,1.06)
  rail(body,[.03,.21,.37,.65,.82].map(u=>[s*(l.half(u)-.08),l.rim(u),l.z(u,1)] as V))
  ring(body,[s*1.4,1.44,-1.14])
 }
 // Broad panoramic bridge and bow lounge. Thin window rims catch low light.
 windows.slab(glass,[0,2.04,2.48],[1.8,.34,.055],.07)
 body.slab(gold,[0,1.83,2.5],[1.95,.07,.07],.025)
 for(const x of [-.72,0,.72])body.slab(cream,[x,2.05,2.48],[.06,.37,.09],.018)
 helm(body,.45,2.74,.92);seat(body,.45,2.68,.22,.78)
 body.slab(teak,[0,.86,2.86],[1.29,.12,.68],.05)
 for(const s of [-1,1])body.slab(coral,[s*.42,1.02,2.88],[.64,.18,.63],.08)
 // Steps connect the passenger deck to the upper lounge, not floating props.
 for(let i=0;i<6;i++)body.slab(teak,[-.97,.82+i*.18,-1.58+i*.19],[.53,.15,.24],.025)
 body.tube(steel,[[-1.27,1.08,-1.64],[-1.27,2.28,-.49]],.023,6)
 body.lathe(navy,[[0,0],[.22,0],[.22,.48],[.17,.58],[0,.60]],[0,2.42,-.39],undefined,12)
 body.lathe(gold,[[0,0],[.24,0],[.24,.11],[0,.11]],[0,2.94,-.39],undefined,12)
 body.tube(steel,[[0,2.43,1.84],[0,3.43,1.84]],.035)
 body.put(sheet(8,6,(u,v)=>[.06*Math.sin(u*7),3.32-v*.31,1.83-u*.62]),coral)
 body.launch(root,.52);const panes=windows.launch(root,.27);panes.material.metalness=.13
 root.name='personal-cruise';return {root,seat:new T.Vector3(.45,2.36,.22)}
}
export function personalVessel(id:PersonalCraft){
 if(id==='kayak')return kayakModel();if(id==='pedal')return pedalModel();if(id==='skiff')return skiffModel();if(id==='catamaran')return catamaranModel()
 return id==='sailboat'?sailboat():id==='cruise'?cruise():watercraftModel(id)
}
