import * as T from 'three'
import type {Outfit} from '../../world/wardrobe/player-clothes.ts'
import {carve} from '../parts/carvings.ts'
import {petal as rosePetal} from '../wardrobe/season-motifs.ts'
import {shape} from '../pets/toys.ts'
import {piping,yarn} from './geometry.ts'
import {sewn} from './sewing.ts'

// The ruby dress moves by itself: a skirt of rose petals that swings, ribbons
// that flutter and cut rubies circling. Each works out its own turn as it is
// drawn, so every room, mirror and visitor shows it without another clock.
const gemCloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.16,metalness:.1,emissive:0xb0142f,emissiveIntensity:.4,side:T.DoubleSide})
type Charm={y:number,z:number,glossy?:boolean,build:(p:T.Group,o:Outfit)=>void,turn:(e:T.Euler,t:number)=>number}
const rubyCharms:readonly Charm[]=[
 {y:.62,z:0,build(p,o){
  p.scale.z=.86
  for(const [n,r,y,len,c] of [[9,.46,-.1,.35,o.color],[9,.43,-.03,.27,0xf98aa3]] as const)for(let i=0;i<n;i++){
   const g=new T.Group();g.rotation.y=(i+(r>.45?0:.5))/n*Math.PI*2;p.add(g)
   shape(g,rosePetal(),c,0,y,r,.2,len,.08).rotation.x=Math.PI-.6
  }
 },turn(e,t){e.set(.055*Math.sin(t*2.1),.12*Math.sin(t*.9),.06*Math.sin(t*2.1+1.4));return .015*Math.sin(t*4.2)}},
 ...[-1,1].map((s):Charm=>({y:.6,z:-.36,build(p,o){
  shape(p,rosePetal(),o.color,s*.1,0,-.02,.1,.2,.07).rotation.z=-s*1.1
  piping(p,0xffe3e6,.03,[[0,0,0],[s*.13,-.16,-.07],[s*.1,-.33,-.03],[s*.2,-.47,-.1]])
 },turn(e,t){e.set(.2+.16*Math.sin(t*2.7+s),0,s*(.08+.1*Math.sin(t*3.3+s)));return 0}})),
 {y:.62,z:0,glossy:true,build(p){
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2,r=.62+.05*(i%3),y=.34*Math.sin(a*2+.6)
   if(i%2){const g=shape(p,new T.OctahedronGeometry(1,0),0xef2f55,r*Math.sin(a),y,r*Math.cos(a),.045,.062,.045);g.rotation.y=a}
   else carve('spark',p,0xffd76b,r*Math.sin(a),y,r*Math.cos(a),.05,.062,.02).rotation.y=a}
 },turn(e,t){e.set(0,t*.85,0);return .05*Math.sin(t*1.6)}}
]
const euler=new T.Euler(),spin=new T.Quaternion(),place=new T.Vector3(),whole=new T.Vector3(1,1,1),local=new T.Matrix4()
let charmCuts:T.BufferGeometry[]|undefined
export function charmsFor(o:Outfit){
 if(!o.ruby)return []
 charmCuts??=rubyCharms.map(c=>sewn(g=>c.build(g,o)))
 return rubyCharms.map((c,i)=>{
  const m=new T.Mesh(charmCuts![i],c.glossy?gemCloth:yarn);m.name='boutique-charm';m.position.set(0,c.y,c.z)
  m.onBeforeRender=()=>{
   if(!m.parent)return
   const t=performance.now()/1000,lift=c.turn(euler,t);place.set(0,c.y+lift,c.z)
   m.matrixWorld.multiplyMatrices(m.parent.matrixWorld,local.compose(place,spin.setFromEuler(euler),whole))
   if(c.glossy)gemCloth.emissiveIntensity=.42+.2*Math.sin(t*3.1)
  }
  return m
 })
}
