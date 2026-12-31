import * as T from 'three'
import {fireSeats,fireSite} from '../../world/homestead/campfire.ts'
import {cushionAt,cushionTop} from '../../world/homestead/rest-seats.ts'
import {boxed,parkPaint} from '../highland/park/materials.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {textured} from '../parts/material-grain.ts'
import {burn,embers,fireLit,flames,glow} from './campfire-flame.ts'

const {PI,cos,sin}=Math,lift=.03
const barkTone=0x9a6b48,wool=[0xd9705c,0xe8b04f,0x5f9f93,0xf1e3c8]
// A round of timber between two points, bark outside and pale rings at the ends.
function log(bark:Joiner,wood:Joiner,a:T.Vector3,b:T.Vector3,r:number,tone=barkTone,char=false){
 const way=b.clone().sub(a),long=way.length(),turn=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),way.normalize())),mid=a.clone().add(b).multiplyScalar(.5)
 const skin=new T.CylinderGeometry(r*.92,r,long,12,5,true)
 bark.put(skin,tone,mid.x,mid.y,mid.z,{rx:turn.x,ry:turn.y,rz:turn.z},.04,p=>char?.3+.7*T.MathUtils.smoothstep(Math.abs(p.y/long+.1),.05,.42):1)
 for(const s of [-1,1]){const end=new T.RingGeometry(0,r*(s>0?.92:1),12,4).rotateX(-s*PI/2).translate(0,s*long/2,0);wood.put(end,0xe0b582,mid.x,mid.y,mid.z,{rx:turn.x,ry:turn.y,rz:turn.z},0,p=>.86+.14*cos(Math.hypot(p.x,p.z)/r*20));end.dispose()}
 skin.dispose()
}
function hearth(stone:Joiner,bark:Joiner,wood:Joiner){
 // River stones, shoulder to shoulder, round a bed of ash.
 const pebble=new T.SphereGeometry(1,12,8),n=15
 for(let i=0;i<n;i++){
  const a=i/n*PI*2,w=.245+.02*sin(i*2.3),h=.21+.035*sin(i*4.1)
  const one=pebble.clone().scale(w,h,.23);stone.put(one,[0xc3b7a5,0xada291,0xd3c8b5,0x9f978b][i*3%4]!,1.08*cos(a),.1,1.08*sin(a),{ry:-a+.12*sin(i*5)},.06);one.dispose()
 }
 pebble.dispose()
 const bed=new T.CylinderGeometry(.95,1.02,.09,28);stone.put(bed,0x5a5049,0,.045,0,undefined,0);bed.dispose()
 for(let i=0;i<11;i++){const a=i*2.4,q=.2+.055*i;stone.ball([0x3a3330,0x4a413c,0x776c63][i%3]!,q*cos(a),.1,q*sin(a),.085,.05,.075,{ry:a})}
 // Three logs on the ash, five leaning together over them.
 for(let i=0;i<3;i++){const a=i*PI/3+.3;log(bark,wood,new T.Vector3(-.68*cos(a),.17+i*.035,-.68*sin(a)),new T.Vector3(.68*cos(a),.17+i*.035,.68*sin(a)),.085,barkTone,true)}
 for(let i=0;i<5;i++){const a=i*PI*.4+.15,b=a+.5;log(bark,wood,new T.Vector3(.72*cos(a),.12,.72*sin(a)),new T.Vector3(-.12*cos(b),1.08+.05*sin(i*3),-.12*sin(b)),.088,barkTone,true)}
}
type Point={x:number,z:number}
function benches(bark:Joiner,wood:Joiner,site:Point,seats:readonly Point[]){
 const half=new T.CylinderGeometry(.33,.33,1.9,18,6,true,PI,PI).rotateX(PI).rotateZ(PI/2)
 const face=new T.CircleGeometry(.33,18,PI,PI)
 for(const [i,p] of seats.entries()){
  const at=(k:Joiner,build:()=>void)=>k.within(p.x-site.x,0,p.z-site.z,{ry:Math.atan2(site.x-p.x,site.z-p.z)},build)
  at(bark,()=>{bark.put(half,barkTone,0,.41,0,undefined,.05);for(const s of [-1,1])for(const e of [-1,1])bark.pole(0x7a5236,s*.62,.1,e*.17,.085,.24,{rx:e*.28})})
  at(wood,()=>{
   for(const s of [-1,1])wood.put(face.clone().rotateY(s*PI/2),0xe3bd8b,s*.951,.41,0,undefined,0,q=>.86+.14*cos(Math.hypot(q.y,q.z)*58))
   wood.box(0xd9ab76,0,.425,0,1.92,.05,.665,undefined,.02)
   // A folded wool pad marks each place.
   for(const s of [-1,1]){
    const c=wool[(i*2+(s>0?1:0))%4]!,top=cushionTop-lift
    wood.box(c,s*cushionAt,top-.03,0,.66,.06,.52,undefined,.02)
    for(const z of [-.17,.17])wood.box(c===0xf1e3c8?0xd9705c:0xfff3dc,s*cushionAt,top-.0005,z,.655,.006,.045,undefined,0)
   }
  })
 }
 half.dispose();face.dispose()
}
/** A burning hearth with log seats round it. All fires share one clock. */
export function fireCircle(parent:T.Object3D,name:string,site:Point&{y:number},seats:readonly Point[]){
 const root=new T.Group(),stone=joiner(401),bark=joiner(409),wood=joiner(419);root.name=name;root.position.set(site.x,site.y+lift,site.z);parent.add(root)
 hearth(stone,bark,wood);benches(bark,wood,site,seats)
 const paint=parkPaint(),lit=(k:Joiner,name:string,m:T.MeshStandardMaterial,size:number)=>{const mesh=k.bake(name,true);boxed(mesh.geometry,size);mesh.material=fireLit(m,name);root.add(mesh)}
 lit(stone,'campfire-stone',paint.stone.clone(),.8);lit(bark,'campfire-bark',paint.bark.clone(),.62)
 lit(wood,'campfire-wood',textured(new T.MeshStandardMaterial({vertexColors:true,roughness:.8}),'timber'),1)
 const burning=[glow(),flames(),embers()];root.add(...burning)
 return burning
}
export function campfire(parent:T.Object3D,preview=false){
 const burning=fireCircle(parent,'north-campfire',{...fireSite,y:0},fireSeats)
 const show=(active:boolean)=>{for(const m of burning)m.visible=active}
 show(!preview)
 return (t:number,active=!preview)=>{burn(t,active);show(active)}
}
