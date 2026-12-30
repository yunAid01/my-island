import * as T from 'three'
import {buildHull,eased,hullLines,sheet,yard,type Lines,type V} from './boat-form.ts'
const cream=0xfff3dc,teal=0x348d91,navy=0x274657,coral=0xe77961,gold=0xf1b24f,oak=0xc78d55,steel=0xc9dedb,green=0x76ab77
type Yard=ReturnType<typeof yard>
// Laid across the foredeck while moored; the rider lifts it to the hands.
function paddle(root:T.Group,rest:V){
 const y=yard(),oar=new T.Group()
 y.tube(oak,[[-.86,0,0],[.86,0,0]],.028,8)
 for(const s of [-1,1])y.slab(gold,[s*1.0,0,0],[.42,.045,.19],.08)
 y.launch(oar,.6);oar.name='paddle';oar.position.set(...rest);root.add(oar)
}
function base(y:Yard,lines:Lines,color:number,deck:number,paint=oak){
 const l=hullLines(lines);buildHull(y,lines,[[navy,()=>-.02],[color,l.rim]],cream,paint,undefined,deck,cream,.035);return l
}
function life(y:Yard,at:V){y.ring((x,h)=>Math.cos(Math.atan2(h,x)*4)>.3?cream:coral,.19,.06,at,[Math.PI/2,0,0])}
function seat(y:Yard,x:number,h:number,z:number,w:number){
 y.slab(teal,[x,h,z],[w,.12,.55],.055)
 y.slab(teal,[x,h+.23,z-.24],[w,.38,.13],.065)
}
export function kayakModel(){
 const root=new T.Group(),y=yard(),l=base(y,{length:4.6,beam:1.38,draft:.19,free:.27,sheer:.10,transom:.09,rake:.16},coral,.05,cream)
 for(const a of [.13,.78])for(const s of [-1,1])y.tube(navy,[[s*.17,.34,l.z(a,1)-.24],[s*.12,.35,l.z(a,1)+.22]],.019,5)
 const deck=(u:number,v:number):V=>{const a=u<.5?.018+u*2*.29:.66+(u-.5)*2*.32;return [(v*2-1)*Math.max(.01,l.half(a)-.018),l.rim(a)+.07*Math.sin(v*Math.PI),l.z(a,1)]}
 for(const [lo,hi] of [[0,.499],[.5,1]] as const)y.put(sheet(18,6,(u,v)=>deck(lo+(hi-lo)*u,v)),coral)
 y.slab(navy,[0,.22,-.15],[.62,.07,1.04],.05);seat(y,0,.24,-.30,.43)
 paddle(root,[0,.445,.98]);y.launch(root,.55);root.name='personal-kayak';return {root,seat:new T.Vector3(0,.10,-.30)}
}
export function pedalModel(){
 const root=new T.Group(),y=yard()
 // Twin rounded pontoons support the deck and a seated, pedal-powered hull.
 for(const s of [-1,1]){
  y.lathe(teal,[[0,-1.38],[.20,-1.30],[.38,-1.02],[.40,0],[.38,.94],[.21,1.28],[0,1.37]],[s*.69,.03,0],[Math.PI/2,0,0],18)
  y.lathe(gold,[[.36,-1.09],[.405,-1.06],[.405,-.98],[.36,-.95]],[s*.69,.03,0],[Math.PI/2,0,0],18)
  y.lathe(gold,[[.35,.92],[.4,.95],[.385,1.03],[.33,1.06]],[s*.69,.03,0],[Math.PI/2,0,0],18)
 }
 y.slab(cream,[0,.33,0],[1.72,.20,2.45],.14)
 for(const s of [-1,1]){y.slab(cream,[s*.38,.56,-.25],[.4,.28,.4],.06);seat(y,s*.38,.77,-.25,.6)}
 // Swan styled water bicycle with a sculpted neck, playful orange bill and eye.
 y.tube(cream,[[0,.44,1.02],[0,.83,1.18],[0,1.52,1.06],[0,1.74,1.29],[0,1.68,1.55]],.18,12)
 y.lathe(gold,[[0,0],[.11,.03],[.12,.16],[0,.25]],[0,1.69,1.66],[Math.PI/2,0,0],14)
 for(const s of [-1,1])y.lathe(navy,[[0,0],[.047,0],[.04,.02],[0,.032]],[s*.158,1.77,1.47],[0,0,-s*Math.PI/2],12)
 y.tube(navy,[[-.78,1.15,.22],[0,1.15,.34],[.78,1.15,.22]],.03,6);y.tube(navy,[[0,.42,.62],[0,1.15,.34]],.04,8)
 for(const s of [-1,1])y.slab(navy,[s*.42,.45,.14],[.66,.05,.2],.02)
 y.launch(root,.74);root.name='personal-pedal';return {root,seat:new T.Vector3(-.38,.42,-.25)}
}
export function skiffModel(){
 const root=new T.Group(),y=yard(),lines:Lines={length:5.15,beam:1.91,draft:.33,free:.44,sheer:.28,transom:.8,rake:.32},l=base(y,lines,green,.13)
 y.slab(cream,[0,.49,1.0],[1.36,.56,1.07],.11)
 y.slab(navy,[0,.80,1.02],[1.47,.12,1.15],.08)
 for(const s of [-1,1])y.slab(0x60949d,[s*.69,.55,1.0],[.045,.28,.78],.04)
 y.slab(0x60949d,[0,.56,1.555],[1.11,.29,.055],.03)
 y.slab(oak,[0,.27,-.2],[1.26,.27,.53],.05);seat(y,0,.47,-.65,.65)
 y.slab(navy,[0,.36,-2.71],[.43,.71,.32],.07)
 y.slab(cream,[0,.75,-2.71],[.55,.24,.48],.08)
 // Lidded catch chest, rod holder, reel and soft safety ring.
 y.slab(teal,[-.55,.42,-1.31],[.62,.47,.44],.06);y.slab(cream,[-.55,.68,-1.31],[.65,.09,.48],.03)
 y.tube(oak,[[.65,.45,-1.78],[.72,1.63,-1.58],[.93,2.15,-1.22]],.019,6)
 y.ring(navy,.085,.025,[.72,.82,-1.71],[Math.PI/2,0,0]);life(y,[.50,.49,-2.05])
 for(const s of [-1,1])y.tube(steel,[[s*.66,l.rim(.76)+.22,1.23],[s*.41,l.rim(.9)+.29,2.19],[0,l.rim(.99)+.29,2.58]],.026,6)
 y.launch(root,.63);root.name='personal-skiff';return {root,seat:new T.Vector3(0,.14,-.65)}
}
export function catamaranModel(){
 const root=new T.Group(),y=yard()
 // Two individually curved, narrow hull shells; a raised bridge carries the lounge.
 for(const s of [-1,1]){
  const hull=yard(),lines:Lines={length:6.45,beam:1.18,draft:.43,free:.51,sheer:.28,transom:.68,rake:.34}
  base(hull,lines,teal,.30);const part=new T.Group();hull.launch(part)
  const mesh=part.children[0] as T.Mesh;y.put(mesh.geometry,undefined,[s*1.24,0,0]);mesh.geometry.dispose();(mesh.material as T.Material).dispose()
 }
 y.slab(cream,[0,.61,-.15],[3.52,.21,3.93],.19)
 for(const z of [-1.3,-.77,-.24,.29,.82,1.35])y.slab(oak,[0,.72,z],[3.40,.055,.47],.025)
 y.slab(cream,[0,1.11,.89],[2.75,.78,1.8],.17)
 y.slab(navy,[0,1.56,.89],[2.86,.2,1.88],.1)
 for(const s of [-1,1])y.slab(0x6ba4ae,[s*1.39,1.17,.91],[.07,.47,1.34],.07)
 y.slab(0x6ba4ae,[0,1.17,1.81],[2.38,.47,.055],.07)
 for(const s of [-1,1])seat(y,s*.9,1.06,-1.24,.92)
 const sail=eased((u,v)=>[.3*Math.sin(v*Math.PI)*(1-u),1.80+u*2.72,.04-2.43*(1-u)*v],.04,.45)
 y.tube(oak,[[0,.72,.04],[0,4.71,.04]],.064)
 y.tube(oak,[[0,1.76,.04],[sail(0,1)[0],1.76,sail(0,1)[2]]],.03,6)
 y.put(sheet(23,18,sail),(_,h)=>h<2.02?coral:cream)
 for(const s of [-1,1]){
  y.tube(steel,[[s*1.24,.6,2.85],[s*1.24,.9,2.85],[s*1.54,.94,1.52],[s*1.54,.94,-1.68]],.026,6)
  life(y,[s*1.43,1.0,-1.18])
 }
 y.launch(root,.57);root.name='personal-catamaran';return {root,seat:new T.Vector3(.9,.69,-1.24)}
}
