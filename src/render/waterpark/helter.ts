import * as T from 'three'
import {box,shape,group} from '../pets/toys.ts'
import {carve} from '../parts/carvings.ts'
import {waterparkDeck as deck} from '../../world/waterpark/waterpark.ts'
import {helter,helterClimb,helterDuration,helterLadder,helterPoint} from '../../world/waterpark/waterpark-west.ts'
import {aqua,coral,cream,navy,teal,wood} from './parts.ts'

// One moulded trough swept along the very path the rider takes.
const profile=[[-.52,.34],[-.43,.37],[-.35,.1],[-.16,.02],[.16,.02],[.35,.1],[.43,.37],[.52,.34],[.45,-.04],[.2,-.13],[-.2,-.13],[-.45,-.04]] as const
function trough(){
 const steps=120,points:number[]=[],faces:number[]=[],n=profile.length
 for(let i=0;i<=steps;i++){
  // Even spacing along the path keeps the turns round.
  const v=(-.3+Math.sqrt(.09+2.8*i/steps))/1.4,p=helterPoint(helterClimb+.0001+v*(helterDuration-helterClimb)),sx=Math.cos(p.yaw),sz=-Math.sin(p.yaw)
  for(const [w,h] of profile)points.push(p.x+sx*w,Math.max(deck.y-.5,p.y)+h-.04,p.z+sz*w)
  if(i)for(let j=0;j<n;j++){const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;faces.push(a,a+n,b,b,a+n,b+n)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap((_,i)=>i%3?[]:[0,0]),2))
 g.setIndex(faces);g.computeVertexNormals()
 return g
}
const post=new T.CylinderGeometry(1,1,1,16),roof=new T.ConeGeometry(1,1,16)
export function helterSkelter(root:T.Group){
 const h=helter,top=deck.y+h.top,front=h.z-h.r
 shape(root,post,cream,h.x,deck.y+(h.top+1.9)/2,h.z,.2,h.top+1.9,.2)
 for(let i=0;i<6;i++)shape(root,post,coral,h.x,deck.y+.55+i*1.1,h.z,.215,.34,.215)
 shape(root,trough(),coral,0,0,0)
 // Brackets hold the coil to the mast.
 for(let i=1;i<8;i++){
  const p=helterPoint(helterClimb+i*.52)
  if(Math.hypot(p.x-h.x,p.z-h.z)>h.r+.1)continue
  const b=box(root,navy,(p.x+h.x)/2,p.y-.17,(p.z+h.z)/2,.09,.1,h.r);b.rotation.y=Math.atan2(p.x-h.x,p.z-h.z)
 }
 // The stair, its stringers and handrails, up to a small landing.
 const rise=h.top,run=front-helterLadder.z,length=Math.hypot(rise,run),pitch=-Math.atan2(rise,run)
 for(let i=1;i<16;i++)box(root,i%2?cream:aqua,h.x,deck.y+rise*i/16,helterLadder.z+run*i/16,.86,.07,.27)
 for(const s of [-1,1]){
  box(root,teal,h.x+s*.47,deck.y+rise/2,helterLadder.z+run/2,.08,.2,length).rotation.x=pitch
  box(root,cream,h.x+s*.47,deck.y+rise/2+.72,helterLadder.z+run/2,.07,.07,length).rotation.x=pitch
  for(let i=1;i<6;i++)box(root,cream,h.x+s*.47,deck.y+rise*i/6+.36,helterLadder.z+run*i/6,.06,.72,.06)
  box(root,navy,h.x+s*.62,deck.y+h.top/2+.75,front-.35,.13,h.top+1.5,.13)
 }
 box(root,teal,h.x,top-.12,front-.32,1.4,.12,.72)
 box(root,coral,h.x,top+1.5,front-.35,1.55,.34,.12)
 // Striped canopy over the mast with a carved star.
 const cap=group(root,h.x,top+1.9,h.z)
 shape(cap,roof,navy,0,.5,0,1.5,1,1.5);shape(cap,post,cream,0,-.03,0,1.52,.12,1.52)
 for(let i=0;i<8;i++){const a=i*Math.PI/4,rib=box(cap,cream,.76*Math.cos(a),.51,.76*Math.sin(a),1.8,.05,.09);rib.rotation.set(0,-a,-Math.atan2(1,1.5),'YXZ')}
 carve('spark',cap,0xffc64d,0,1.2,0,.24,.3,.12)
 for(const x of [-25.4,-24.2])box(root,navy,x,deck.y-.05,front,.1,1.3,.1)
 box(root,wood,h.x,deck.y+.05,h.z,.9,.1,.9)
}
