import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const material=(color:number)=>new T.MeshStandardMaterial({color,roughness:.68})
const blue=material(0x184ab0),navy=material(0x24354a),cream=material(0xfff4d6),sand=material(0xe9bf90),orange=material(0xf9aa53),sky=material(0x91c6d5)
const lens=new T.MeshStandardMaterial({color:0x17495d,metalness:.22,roughness:.2})
const round=new RoundedBoxGeometry(1,1,1,2,.075)
const box=new T.BoxGeometry(1,1,1)
function piece(p:T.Group,g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number){
 const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.castShadow=mesh.receiveShadow=true;p.add(mesh);return mesh
}
export function runningShoe(){
 const p=new T.Group();p.name='pilot-running-shoe'
 piece(p,round,navy,0,.04,.058,.36,.068,.51)
 piece(p,round,cream,0,.077,.058,.365,.067,.515)
 piece(p,round,blue,0,.17,.055,.34,.23,.49)
 piece(p,round,sky,0,.16,.245,.322,.16,.11)
 piece(p,round,navy,0,.222,-.118,.24,.15,.154)
 for(let i=0;i<3;i++)piece(p,round,cream,0,.278-.013*i,.01+.061*i,.18,.018,.027)
 for(const s of [-1,1])piece(p,round,orange,s*.166,.17,.008,.022,.073,.11).rotation.x=.16
 return p
}
export function runningGlasses(){
 const p=new T.Group();p.name='pilot-running-glasses'
 for(const s of [-1,1]){
  piece(p,round,navy,s*.265,0,0,.46,.30,.072)
  piece(p,round,lens,s*.265,.006,.043,.39,.233,.033)
  piece(p,round,blue,s*.48,.039,-.04,.065,.105,.15)
  piece(p,round,navy,s*.54,.035,-.235,.054,.05,.44)
 }
 piece(p,round,navy,0,.067,0,.10,.064,.067)
 return p
}
// Only the mirror's separate avatar receives these test accessories. No live
// ownership or wearable records are written, including on clearing the preview.
const fittings=new WeakMap<T.Group,T.Group[]>()
export function previewRunningGear(root:T.Group,enabled:boolean){
 let items=fittings.get(root)
 if(!items&&enabled){
  const head=root.getObjectByName('portrait-head'),boots=root.getObjectsByProperty('name','stride-boot')
  if(!head||boots.length!==2)return false
  const glasses=runningGlasses();glasses.position.set(0,.01,.675);head.add(glasses)
  items=[glasses,...boots.map(boot=>{const shoe=runningShoe();boot.add(shoe);return shoe})]
  fittings.set(root,items)
 }
 items?.forEach(item=>item.visible=enabled)
 return !!items
}
export function wardrobeCabinet(){
 // Over-dresser wall-mounted unit; no new floor footprint, drawer still opens.
 const p=new T.Group();p.name='personal-wardrobe-pilot'
 piece(p,round,sand,0,.56,-.27,2.55,1.16,.10)
 for(const s of [-1,1])piece(p,round,sand,s*1.24,.56,0,.09,1.18,.61)
 piece(p,round,cream,0,1.13,0,2.6,.11,.65)
 piece(p,round,cream,0,.055,0,2.6,.11,.65)
 piece(p,round,navy,0,.88,.12,2.34,.045,.045)
 for(let i=0;i<4;i++){
  const x=-.81+.54*i
  piece(p,round,i%2?sky:blue,x,.48,.12,.34,.63,.08)
  piece(p,round,i%2?sky:blue,x-.22,.65,.12,.16,.24,.085).rotation.z=-.28
  piece(p,round,i%2?sky:blue,x+.22,.65,.12,.16,.24,.085).rotation.z=.28
  piece(p,round,cream,x,.815,.12,.16,.11,.045)
 }
 return p
}
export function runningShopPilot(){
 const p=new T.Group();p.name='running-shop-pilot'
 piece(p,round,navy,0,.11,0,5.4,.22,3.8)
 piece(p,round,cream,0,1.56,-.1,5.16,2.75,3.4)
 piece(p,round,blue,0,2.97,-.1,5.4,.25,3.65)
 piece(p,round,navy,0,3.12,.9,5.1,.16,1.65)
 for(const s of [-1,1]){
  piece(p,round,navy,s*1.63,1.43,1.66,1.42,1.76,.14)
  piece(p,round,sky,s*1.63,1.43,1.747,1.28,1.57,.035)
  piece(p,round,cream,s*1.63,.75,1.84,1.35,.085,.14)
  const shoe=runningShoe();shoe.scale.setScalar(1.6);shoe.position.set(s*1.63,.783,1.79);shoe.rotation.y=s*.35;p.add(shoe)
 }
 piece(p,round,blue,0,1.15,1.73,1.05,2.02,.18)
 piece(p,round,sky,0,1.32,1.84,.76,1.32,.05)
 piece(p,round,orange,.35,1.07,1.89,.07,.16,.05)
 // A shoe emblem and runner stripe identify this tiny original boutique.
 piece(p,round,navy,0,2.65,1.72,4.7,.5,.28); const emblem=runningShoe();emblem.position.set(0,2.47,1.87);emblem.scale.setScalar(1.5);emblem.rotation.y=Math.PI/2;p.add(emblem)
 for(const s of [-1,1]){
  piece(p,box,blue,s*1.45,2.69,1.86,1.7,.16,.06)
  piece(p,round,orange,s*1.85,2.87,1.91,.73,.10,.065)
 }
 const bench=new T.Group();bench.position.set(1.35,0,2.65);p.add(bench)
 piece(bench,round,sand,0,.59,0,1.7,.14,.62)
 for(const s of [-1,1])piece(bench,round,navy,s*.68,.28,0,.12,.55,.53)
 const glasses=runningGlasses();glasses.position.set(0,.812,.10);bench.add(glasses)
 return p
}
