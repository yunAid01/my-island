import * as T from 'three'
import {box,group,shape} from '../toys.ts'
import {islandGear,islandIds} from '../../world/gear-dungeon/gear.ts'
import {icon} from './motifs.ts'
import type {Specialty} from '../../world/gear-dungeon/specialty-craft.ts'
const cyl=new T.CylinderGeometry(.5,.5,1,12),ring=new T.TorusGeometry(.5,.055,7,24)
const cork=0xcbb188,wood=0xb68c60,cream=0xf7e9c8,steel=0xa2b1b1,dark=0x4b5355
const v=(x:number,y:number,z=0)=>new T.Vector3(x,y,z)
function beam(g:T.Group,c:number,a:T.Vector3,b:T.Vector3,w:number){
 const delta=b.clone().sub(a),p=a.clone().lerp(b,.5)
 const m=shape(g,cyl,c,p.x,p.y,p.z,w,delta.length()+.004,w)
 m.quaternion.setFromUnitVectors(v(0,1),delta.normalize());return m
}
export function rodStations(c:Specialty){
 const k=islandIds.indexOf(c.island),tip=.22+(k%4)*.12+c.tier*.012,len=2.72+c.tier*.045
 return Array.from({length:13},(_,i)=>{const t=i/12;return v(t*t*tip,.65+t*len,Math.sin(t*Math.PI)*.03)})
}
export function detailedRod(g:T.Group,c:Specialty){
 const {base,accent,glow}=islandGear[c.island],ps=rodStations(c)
 shape(g,cyl,base,0,.045,0,.29,.09,.29)
 shape(g,cyl,cork,0,.31,0,.24,.51,.24)
 for(let i=0;i<7;i++)shape(g,cyl,i%2?wood:cream,0,.10+i*.065,0,.248,.023,.248)
 shape(g,cyl,accent,0,.59,0,.27,.13,.27)
 for(let i=1;i<ps.length;i++)beam(g,i>8?glow:i%4===0?accent:base,ps[i-1]!,ps[i]!,.14-i*.0065)
 const reel=v(.16,.72,.03)
 box(g,base,.09,.68,0,.22,.14,.23)
 shape(g,cyl,dark,reel.x,reel.y,reel.z,.35,.19,.35).rotation.x=Math.PI/2
 for(const z of [-.075,.15])shape(g,cyl,accent,reel.x,reel.y,z,.38,.045,.38).rotation.x=Math.PI/2
 shape(g,cyl,cream,reel.x,reel.y,.17,.19,.04,.19).rotation.x=Math.PI/2
 beam(g,steel,v(.20,.72,-.12),v(.38,.83,-.12),.06);shape(g,cyl,cork,.38,.83,-.12,.11,.12,.11).rotation.x=Math.PI/2
 let last=v(.16,.72,.16)
 for(const i of [2,4,6,8,10,12]){
  const p=ps[i]!,r=.09-i*.004,guided=p.clone().add(v(0,.01,r+.035))
  beam(g,accent,p,guided.clone().add(v(0,0,-r)),.035)
  const guide=shape(g,ring,steel,guided.x,guided.y,guided.z,r*2,r*2,r*2)
  guide.rotation.x=Math.PI/2
  beam(g,cream,last,guided,.012);last=guided
 }
 const terminal=last.clone().add(v(.27,-.30,.04));beam(g,cream,last,terminal,.012)
 shape(g,new T.LatheGeometry([new T.Vector2(0,-.11),new T.Vector2(.055,-.07),new T.Vector2(.073,.035),new T.Vector2(0,.12)],12),accent,terminal.x,terminal.y-.10,terminal.z)
 shape(g,cyl,glow,terminal.x,terminal.y-.045,terminal.z,.078,.055,.078)
 // Theme patch is mounted on the solid reel cover, not floating in the air.
 if(c.tier>=3)icon(g,c.island,.16,.72,.186,.105)
 if(c.tier>=7)for(const y of [.58,.66])shape(g,cyl,glow,0,y,0,.285,.036,.285)
}
export function detailedInsectNet(g:T.Group,c:Specialty){
 const {base,accent,glow}=islandGear[c.island],variant=islandIds.indexOf(c.island),shaft=1.63+c.tier*.014,rx=.47+(variant%3)*.045,ry=.55+c.tier*.009,center=shaft+ry
 shape(g,cyl,base,0,.042,0,.25,.084,.25)
 shape(g,cyl,wood,0,shaft/2,0,.15,shaft,.15)
 shape(g,cyl,cork,0,.25,0,.22,.40,.22)
 for(let k=0;k<6;k++)shape(g,cyl,base,0,.10+k*.06,0,.232,.025,.232)
 shape(g,cyl,steel,0,shaft-.055,0,.24,.23,.24)
 // Double rim with narrow fabric binding and a real, deep tapering net.
 const edge=(a:number)=>v(Math.cos(a)*rx,center+Math.sin(a)*ry,0)
 const point=(a:number,t:number)=>v(Math.cos(a)*rx*(1-t*.72),center+Math.sin(a)*ry*(1-t*.72),-.70*t)
 const n=18
 for(let i=0;i<n;i++){
  const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n
  beam(g,accent,edge(a),edge(b),.09)
  for(const t of [0,.25,.5,.75])beam(g,cream,point(a,t),point(a,t+.25),.016)
  for(const t of [.25,.5,.75,1])beam(g,cream,point(a,t),point(b,t),.013)
  if(i%3===0)shape(g,cyl,glow,edge(a).x,edge(a).y,0,.105,.055,.105).rotation.z=a
 }
 if(c.tier>=4)icon(g,c.island,0,shaft-.11,.13,.15)
 if(c.tier>=7)shape(g,cyl,glow,0,shaft-.20,0,.23,.045,.23)
}
const pick=(()=>{const s=new T.Shape();s.moveTo(-.97,.08);s.quadraticCurveTo(-.75,.54,-.20,.61);s.quadraticCurveTo(0,.64,.20,.61);s.quadraticCurveTo(.75,.54,.97,.08);s.quadraticCurveTo(.62,.29,.27,.34);s.quadraticCurveTo(0,.29,-.27,.34);s.quadraticCurveTo(-.62,.29,-.97,.08);return new T.ExtrudeGeometry(s,{depth:.19,bevelEnabled:true,bevelSize:.045,bevelThickness:.04,bevelSegments:2,steps:1,curveSegments:7})})()
export function detailedPick(g:T.Group,c:Specialty){
 const {base,accent,glow}=islandGear[c.island],k=.88+c.tier*.022
 shape(g,cyl,dark,0,.04,0,.29,.08,.27)
 shape(g,cyl,wood,.025,.99,0,.19,1.94,.19).rotation.z=-.026
 shape(g,cyl,cork,0,.29,0,.25,.48,.25)
 for(let i=0;i<7;i++)shape(g,cyl,base,0,.10+i*.063,0,.262,.023,.262)
 shape(g,pick,base,0,1.76,-.115,k,1,1)
 shape(g,pick,accent,0,1.79,-.128,k*.85,.86,.65)
 box(g,steel,0,1.97,0,.34,.43,.31)
 box(g,accent,0,2.005,.16,.27,.28,.05)
 if(c.tier>=4)icon(g,c.island,0,2.005,.19,.135)
 if(c.tier>=7){for(const y of [1.65,1.72])shape(g,cyl,glow,0,y,0,.25,.035,.25)}
}
