import {tileGeometry} from '../draw-savings.ts'
import * as T from 'three'
import {joiner} from '../house-kit.ts'
import type {Kit} from '../shop-room.ts'
import {melt,limb,ball,both,sculpt} from '../soft-form.ts'
import {quayProps} from '../../world/harbor-town/quay.ts'
import {waterMaterial} from '../waterpark/parts.ts'
import {islandWood} from '../island-wood.ts'
import {archTrim,blue,brass,dome,rope,stone,timber,turned,type Lamps} from './masonry.ts'

const at=(id:string)=>quayProps.find(p=>p.id===id)!
// A marble whale diving into a round pool: only the tail is above the water.
function fountain(k:Kit){
 const {x,z}=at('whale-fountain')
 k.within(x,0,z,{},()=>{
  const rim=new T.LatheGeometry(([[1.5,-.02],[1.66,0],[1.66,.12],[1.55,.18],[1.55,.44],[1.68,.5],[1.68,.62],[1.36,.62],[1.36,.2],[0,.18]] as const).map(([r,y])=>new T.Vector2(r,y)),40);rim.scale(1,1,.77);k.put(rim,stone.white,0);rim.dispose()
  for(let i=0;i<20;i++){const a=i*Math.PI/10;k.box(i%2?blue.roof:blue.light,1.56*Math.cos(a),.31,1.2*Math.sin(a),.06,.2,.24,{ry:-Math.atan2(Math.sin(a)*1.56,Math.cos(a)*1.2)})}
  // Seen from the doors the flukes spread left and right.
  const tail=sculpt([{form:melt(.12,limb([[0,.2,.18],[0,.8,.12],[0,1.35,-.06],[0,1.72,-.1]],[.5,.36,.2,.15]),both(limb([[0,1.7,-.1],[.42,1.95,-.06],[.86,2.16,.06],[1.12,2.1,.14]],[.15,.17,.12,.03])),both(ball(.45,1.86,-.05,.36,.12,.1,.5))),paint:0xf7f4ea,cell:.075}])
  k.put(tail,0xf4f1e6,0,0,0,undefined,0);tail.dispose()
 })
}
// The day's catch on the scales: a moonfish as tall as a player.
function gantry(k:Kit){
 const {x,z}=at('catch-gantry')
 k.within(x,0,z,{},()=>{
  for(const s of [-1,1])for(const e of [-1,1])k.box(timber,s*1.62,1.4,e*.32,.16,2.95,.16,{rx:-e*.2})
  k.box(0x7c4c30,0,2.82,0,3.75,.22,.24);for(const s of [-1,1]){k.box(blue.roof,s*1.62,2.98,0,.4,.12,.5);k.box(timber,s*1.2,2.5,0,.1,.75,.1,{rz:s*.85})}
  k.pole(0x59616b,0,2.6,0,.018,.5);k.ball(brass,0,2.36,0,.1);k.tube(0x59616b,.03,[[0,2.3,0],[.09,2.2,0],[.03,2.1,0],[-.05,2.14,0]],6)
  const disc=(c:number,w:number,h:number,d:number,y:number)=>{const g=new T.SphereGeometry(1,28,16);g.scale(w,h,d);k.put(g,c,0,y,0,undefined,0,p=>.86+.2*Math.max(0,-p.y)/h);g.dispose()}
  disc(0x7fa6bd,.68,.74,.2,1.34)
  const fin=(points:[number,number][],px:number,py:number)=>{const s=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b))),g=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.025,bevelThickness:.02,bevelSegments:2});g.translate(0,0,-.025);k.put(g,0x5b829d,px,py,0);g.dispose()}
  fin([[-.05,-.1],[.18,-.1],[.42,.55],[.3,.6]],.2,1.92);fin([[-.05,.1],[.18,.1],[.42,-.55],[.3,-.6]],.2,.76)
  fin([[0,-.5],[.13,-.42],[.2,-.2],[.14,0],[.2,.2],[.13,.42],[0,.5]],.62,1.34)
  for(const f of [-1,1]){k.ball(0xfffdf0,-.36,1.46,f*.17,.09,.09,.035);k.ball(0x26333f,-.375,1.46,f*.19,.05,.05,.03);k.box(0x4e7088,-.02,1.3,f*.205,.2,.26,.03,{rz:.3})}
  k.tube(0x3f5a70,.022,[[-.66,1.24,.05],[-.6,1.2,.11],[-.52,1.22,.15]],5)
  // Squid drying on a line and two fish boxes below.
  k.tube(rope,.018,[[-1.55,2.35,.1],[-1.1,2.27,.1],[-.72,2.3,.1]],5)
  for(const px of [-1.35,-.98]){k.cone(0xf3c2ac,px,2.05,.1,.1,.42,{rz:Math.PI});k.cone(0xf0b39a,px,2.24,.1,.2,.12);for(let j=-2;j<=2;j++)k.pole(0xf3c2ac,px+j*.03,1.72,.1,.014,.32,{rz:j*.1})}
  for(const [bx,c] of [[1.05,0xb8804c],[1.18,0xc79359]] as const){const y=c===0xb8804c?.2:.56;k.box(c,bx,y,.05,.78,.34,.56,{ry:bx*.1});for(let i=0;i<4&&y>.5;i++)k.ball(i%2?0x8fb3c5:0xe9a08a,bx-.24+i*.16,y+.2,.05+.06*(i%2),.07,.06,.2)}
 })
}
function anchor(k:Kit){
 const {x,z}=at('anchor'),iron=0x50627a
 k.within(x,0,z,{},()=>{
  k.box(stone.white,0,.12,0,1.35,.26,.95);k.box(stone.warm,0,.3,0,1.05,.14,.7)
  k.within(0,.36,0,{rz:.16},()=>{
   k.pole(iron,0,.82,0,.075,1.35);k.box(timber,0,1.32,0,.95,.12,.12);const g=new T.TorusGeometry(.14,.04,7,18);k.put(g,brass,0,1.62,0);g.dispose()
   k.tube(iron,.075,[[-.62,.56,0],[-.5,.26,0],[0,.08,0],[.5,.26,0],[.62,.56,0]],8)
   for(const s of [-1,1])k.cone(iron,s*.64,.62,0,.16,.32,{rz:-s*.35})
  })
  for(let i=0;i<9;i++){const a=i*.7,q=.36+.02*i,g=new T.TorusGeometry(.075,.022,5,10);k.put(g,0x6b7c92,q*Math.cos(a),.4,.24*Math.sin(a),{rx:i%2?Math.PI/2:.3,ry:a});g.dispose()}
 })
}
function beacon(k:Kit,glow:Lamps){
 const {x,z}=at('beacon')
 k.within(x,0,z,{},()=>{
  turned(k,stone.white,0,0,0,[[1.02,0],[1.02,.3],[.88,.34],[.74,2.7],[.86,2.82],[.98,2.95],[.98,3.1],[0,3.1]],28)
  turned(k,0xe26752,0,0,0,[[.835,1.25],[.845,1.25],[.8,1.95],[.79,1.95]],28)
  k.within(0,.3,.86,{rx:-.05},()=>{archTrim(k,blue.roof,.6,1.25,0,.1,.14);k.box(blue.deep,0,.55,-.02,.56,1.1,.08)})
  for(let i=0;i<6;i++){const a=i*Math.PI/3;k.pole(blue.deep,.55*Math.cos(a),3.55,.55*Math.sin(a),.035,.9)}
  dome(k,0,4,0,.76,0,.24,.75)
 })
 glow.add(new T.CylinderGeometry(.42,.42,.86,16),x,3.54,z)
}
// Four-legged blocks tumbled round the open end of the breakwater, clear of the
// boats, each one sitting differently.
function tetrapods(k:Kit){
 for(let i=0;i<14;i++){
  const back=i%2,px=57.1+1.1*back+.3*k.roll(),pz=107.6+i*.36
  k.within(px,-1.35-.32*back,pz,{rx:k.roll()*6,ry:k.roll()*6,rz:k.roll()*6},()=>{
   for(const [a,b,c] of [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]] as const){
    const leg=new T.CylinderGeometry(.17,.29,.78,10);leg.translate(0,.36,0);leg.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(a,b,c).normalize()));k.put(leg,i%3?0xb9bdb8:0xa6ada9,0,0,0,undefined,.1);leg.dispose()
   }
  })
 }
}
export function landmarks(parent:T.Object3D,glow:Lamps){
 const k=joiner(919)
 fountain(k);gantry(k);anchor(k);beacon(k,glow);tetrapods(k)
 const palms=quayProps.filter(p=>p.id==='palm')
 for(const {x,z} of palms){turned(k,stone.white,x,0,z,[[.62,0],[.66,.1],[.6,.44],[.7,.5],[.7,.58],[.5,.58],[.48,.46],[0,.46]],20);k.box(blue.roof,x,.27,z+.63,.5,.12,.04)}
 const sights=k.bake('harbor-landmarks');tileGeometry(sights.geometry,8);parent.add(sights)
 const {x,z}=at('whale-fountain'),pool=new T.Mesh(new T.CircleGeometry(1.42,36),waterMaterial());pool.rotation.x=-Math.PI/2;pool.scale.y=.77;pool.position.set(x,.47,z);pool.name='fountain-water';parent.add(pool)
 const g=islandWood('desert','palm').clone(),tree=new T.InstancedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),palms.length),q=new T.Object3D()
 palms.forEach((p,i)=>{q.position.set(p.x,.4,p.z);q.rotation.y=i*2.1+.4;q.scale.setScalar(.66+.07*(i%3));q.updateMatrix();tree.setMatrixAt(i,q.matrix)})
 tree.castShadow=tree.receiveShadow=true;tree.name='harbor-palms';tree.computeBoundingSphere();parent.add(tree)
}
