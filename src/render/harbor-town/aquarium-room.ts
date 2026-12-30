import {roomStaff} from '../staff/work-motions.ts'
import * as T from 'three'
import {interior} from '../../world/shops/shop-interiors.ts'
import {joiner} from '../parts/house-kit.ts'
import {animalFigure} from '../people/animal-crew.ts'
import {type ShopScene} from '../shops/shop-goods.ts'
import {wallSign,type Kit} from '../shops/shop-room.ts'
import {group} from '../pets/toys.ts'
import {aquariumFish,type Specimen} from './aquarium-fish.ts'
import {tunnelReveal} from './aquarium-reveal.ts'
import {aquariumAccessoryModels} from './aquarium-accessory-models.ts'
import {aquariumSites,type AquariumPlacement} from '../../world/fishing/aquarium/aquarium-accessories.ts'
import {bubbles,glassVault,glassWall,lightOn,surface,waterClock} from './aquarium-water.ts'
import {hall} from './aquarium-hall.ts'
import {helpers} from '../plaza-gardens/helpers.ts'
import {aquariumHelpers} from '../../world/harbor-town/aquarium-hall.ts'
import {archTrim,blue,brass,stone,turned} from './masonry.ts'

export type AquariumLink={stock:()=>readonly Specimen[],level:()=>number,accessories?:()=>readonly AquariumPlacement[],open:()=>void,tour:()=>void,bugs:()=>readonly number[],hall:()=>void}
const wide=12,front=3.2,back=-3.8,deep=4.1,mainFront=-7.4,mainBack=-13,mainHigh=5.1,arch=[3.4,2.75] as const
const sand=0xead2a0,corals=[0xf4826c,0xf7bd57,0xe8739a,0x9c7fd6,0x4fb99b]
function reef(k:Kit,cx:number,cz:number,w:number,d:number,n:number,clear=0){
 for(let i=0;i<n;i++){
  const x=cx+(k.roll()-.5)*w,z=cz+(k.roll()-.5)*d,s=.7+.7*k.roll(),c=corals[i%5]!
  if(Math.abs(x)<clear||aquariumSites.some(([a,b])=>Math.hypot(x-a,z-b)<1.7))continue
  k.within(x,.12,z,{ry:k.roll()*6},()=>{
   k.box([0x7d7f94,0x8b8590,0x6f7f8d][i%3]!,0,.08*s,0,.7*s,.34*s,.55*s,{rx:.15,rz:.1},.1)
   if(i%4===0)for(let j=0;j<7;j++){const a=j*.9;k.tube(c,.045*s,[[0,.2*s,0],[.12*s*Math.cos(a),.5*s,.12*s*Math.sin(a)],[.3*s*Math.cos(a),(.72+.1*(j%3))*s,.3*s*Math.sin(a)]],6)}
   else if(i%4===1)for(let j=0;j<5;j++)k.tube(0x3fa37d,.035*s,[[j*.09-.18,.1,0],[j*.09-.1,.55*s,.08],[j*.09-.24,1.05*s,0],[j*.09-.12,(1.45+.2*(j%3))*s,.06]],5)
   else if(i%4===2){for(let j=0;j<4;j++)turned(k,c,.2*s*Math.cos(j*1.8),.18*s,.2*s*Math.sin(j*1.8),[[.05*s,0],[.09*s,(.3+.1*j)*s],[.13*s,(.38+.1*j)*s],[.07*s,(.36+.1*j)*s],[0,(.2+.1*j)*s]],10)}
   else {const g=new T.CylinderGeometry(.42*s,.08*s,.34*s,14,1);k.put(g,c,0,.42*s,0);g.dispose();k.pole(corals[(i+2)%5]!,0,.61*s,0,.33*s,.03)}
  })
 }
}
function shell(k:Kit){
 // Slate tiles, a pale path that leads through the tunnel to the great tank.
 for(let i=-11;i<=11;i++)for(let j=-7;j<=17;j++){const path=Math.abs(i)<=1,z=j*1.06;k.box(path?(i+j)%2?0x8ec6d6:0x7db7cb:(i+j)%2?0x35597a:0x2f5070,i*1.06,-.06,z,1.04,.12,1.04,undefined,.05)}
 for(const s of [-1,1]){
  k.box(0x23496c,s*(wide+.25),2.1,7.6,.3,4.3,23,undefined,0);k.box(blue.light,s*(wide+.06),1.05,11.2,.08,.12,15.6);k.box(brass,s*(wide+.06),1.2,11.2,.09,.04,15.6)
  for(let i=0;i<10;i++){const z=4.3+i*1.5;k.within(s*(wide+.08),.1,z,{ry:-s*Math.PI/2},()=>{archTrim(k,stone.white,1.05,2.9,.02,.12,.14);k.box(0x2f6f99,0,1.35,-.02,1.0,2.5,.04)})}
 }
 k.box(0x173a5a,0,2.8,mainBack-.2,wide*2+.8,6,.3,undefined,0)
 for(const s of [-1,1])k.box(0x173a5a,s*(wide+.25),2.8,(mainFront+mainBack)/2,.3,6,6,undefined,0)
 k.box(sand,0,.03,-.3,wide*2+.1,.1,6.96,undefined,0);k.box(0x8ec6d6,0,.045,-.3,3.45,.1,7.1,undefined,.02)
 k.box(sand,0,.05,(mainFront+mainBack)/2,wide*2+.1,.2,5.5,undefined,0)
 // Frames: white arches at both ends of the tunnel, ribs along it.
 for(const z of [front,back])for(const s of [-1,1]){k.box(stone.white,s*(wide-.05),deep/2,z,.24,deep,.3);k.box(blue.roof,s*6.9,.17,z,10.2,.34,.3)}
 for(const z of [-2.05,-.3,1.45])k.within(0,0,z,{},()=>archTrim(k,blue.roof,arch[0]+.02,arch[1]+.01,0,.07,.09,blue.roof))
 for(const s of [-1,1]){k.box(stone.white,s*(wide-.15),mainHigh/2,mainFront,.34,mainHigh,.4);for(const u of [2.9,7.4])k.box(brass,s*u,mainHigh/2,mainFront,.07,mainHigh-.2,.09)}
 k.box(stone.white,0,mainHigh+.12,mainFront,wide*2+.2,.34,.42);k.box(blue.roof,0,.24,mainFront,wide*2-.1,.48,.4);k.box(stone.white,0,.5,mainFront+.12,wide*2-.1,.09,.36)
 k.box(brass,0,1.02,mainFront+.52,8.6,.05,.05);for(let i=-4;i<=4;i++)k.box(brass,i*1.06,.5,mainFront+.52,.05,1.02,.05)
}
// The arch and lintel at one end of the tunnel. Once you are past it they would
// stand between you and the camera, so the room takes them away.
function portal(root:T.Group,z:number){
 const g=group(root),k=joiner(z>0?947:953)
 k.within(0,0,z,{},()=>archTrim(k,stone.white,arch[0],arch[1],0,.24,.34));k.box(stone.white,0,deep+.08,z,wide*2+.2,.2,.26)
 g.add(k.bake('tunnel-portal'));return g
}
function lobby(k:Kit){
 const s=interior('aquarium').stands,desk=s.find(s=>s.id==='keeper')!,pool=s.find(s=>s.id==='touch')!
 const z=desk.z+desk.d-.42
 k.box(stone.white,desk.x,.5,z,desk.w*2-.1,1,.72);k.box(blue.roof,desk.x,1.04,z,desk.w*2+.1,.1,.86);k.box(brass,desk.x,.18,z+.37,desk.w*2-.2,.06,.02)
 for(let i=0;i<9;i++)k.box(i%2?blue.light:0xbfe3ee,desk.x+(i-4)*.36,.56+.09*Math.sin(i*1.4),z+.365,.33,.2,.03,{rz:.2*Math.cos(i*1.4)})
 // Scales, a lidded carrying tank and a bell for the gifts.
 k.box(brass,desk.x-1.05,1.13,z,.5,.08,.4);k.pole(brass,desk.x-1.05,1.24,z,.05,.18);turned(k,0xd6e6ea,desk.x-1.05,1.33,z,[[.08,0],[.27,.06],[.3,.13],[.26,.1],[0,.05]],20)
 k.box(0x7fd4e6,desk.x+1.05,1.27,z,.6,.34,.42);k.box(0xf4f0e2,desk.x+1.05,1.46,z,.66,.06,.48);k.box(blue.deep,desk.x+1.05,1.53,z,.26,.07,.08)
 // The touch pool is a low oval basin with starfish and shells.
 const rim=new T.LatheGeometry(([[1,0],[1.05,.1],[1.0,.6],[1.08,.68],[1.08,.78],[.88,.78],[.86,.45],[0,.45]] as const).map(([r,y])=>new T.Vector2(r,y)),40);rim.scale(pool.w-.05,1,pool.d-.05);k.put(rim,stone.white,pool.x,0,pool.z);rim.dispose()
 for(let i=0;i<24;i++){const a=i*Math.PI/12;k.box(i%2?blue.roof:blue.light,pool.x+Math.cos(a)*(pool.w-.03),.35,pool.z+Math.sin(a)*(pool.d-.03),.05,.2,.24,{ry:-Math.atan2(Math.sin(a)*pool.w,Math.cos(a)*pool.d)})}
 for(const [i,[x,pz]] of ([[-.7,.15],[.15,-.4],[.75,.2],[-.1,.45]] as const).entries())for(let j=0;j<5;j++){const a=j*Math.PI*.4+i;k.pole([0xf2744f,0xf3b04a,0xd85f8c,0x7d8fe0][i]!,pool.x+x+.13*Math.cos(a),.52,pool.z+pz+.13*Math.sin(a),.05,.25,{rz:Math.PI/2,ry:-a})}
 for(let i=0;i<8;i++)k.ball(i%2?0xfff0dc:0xf2b9a8,pool.x+1.2*Math.cos(i*2.4)*(.5+.06*i),.49,pool.z+.7*Math.sin(i*2.4)*(.5+.06*i),.09,.05,.08)
}
export function aquariumRoom(link:AquariumLink,position:()=>number):ShopScene{
 const scene=new T.Scene();scene.background=new T.Color(0x0c2c48)
 const k=joiner(941),root=group(scene);shell(k);lobby(k)
 reef(k,wide/2+1.2,-.3,wide-3.4,5.6,24);reef(k,0,-11.2,wide*2-.8,3.2,34)
 const built=k.bake('aquarium-shell');root.add(built)
 surface(scene,0,deep-.12,(front+back)/2,wide*2-.1,front-back-.1);surface(scene,0,mainHigh-.2,(mainFront+mainBack)/2,wide*2-.1,mainFront-mainBack)
 const pool=interior('aquarium').stands.find(s=>s.id==='touch')!;surface(scene,pool.x,.66,pool.z,pool.w*1.35,pool.d*1.35)
 glassWall(scene,0,front,wide*2-.1,deep,arch);glassWall(scene,0,back,wide*2-.1,deep,arch);glassVault(scene,arch[0],arch[1],back,front);glassWall(scene,0,mainFront,wide*2-.1,mainHigh)
 lightOn(scene,0,.12,-.3,wide*2-.1,6.9,.34);lightOn(scene,0,.17,-10.2,wide*2-.1,5.5,.4);lightOn(scene,0,.02,-5.6,wide*2-.1,3.4,.2);lightOn(scene,0,.02,11.1,wide*2-.1,15.6,.1)
 const gates=[portal(root,front),portal(root,back)]
 const bubble=bubbles(scene,[[-9.6,1.6,deep],[8.9,-2.4,deep],[-3.4,-2.6,deep],[-10.2,-9,mainHigh],[9.8,-11.5,mainHigh],[1.2,-12,mainHigh]])
 const swim=aquariumFish(scene,link.stock,link.level),accessories=aquariumAccessoryModels(root,link.accessories??(()=>[]))
 const sun=new T.DirectionalLight(0xe6f8ff,1.75),fill=new T.HemisphereLight(0xc8f1ff,0x2b6f92,1.75),glow=new T.PointLight(0x58d8ff,30,15,1.4),warm=new T.PointLight(0xffd39a,12,9,1.6)
 sun.position.set(-6,20,15);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.03;sun.shadow.bias=-.0004
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:20,bottom:-18,near:1,far:50});glow.position.set(0,3.4,-9.4);warm.position.set(-8,3,16.5);scene.add(sun,fill,glow,warm)
 const desk=interior('aquarium').stands[0]!,keeper=animalFigure(root,'otter');keeper.model.position.set(desk.x,.24,desk.z-.35)
 const crew=helpers(root,aquariumHelpers,(f,h,t,visitor)=>roomStaff(f,'aquarium',t,visitor,Number(h.id.slice(3))*2.7)),show=hall(scene,root)
 let sign:T.Mesh|undefined,shown=''
 function refresh(){
  const n=link.stock().length,text=n?'우리가 기증한 물고기 '+n+'종':'첫 물고기를 기다리는 중'
  if(text===shown)return
  if(sign){sign.removeFromParent();sign.geometry.dispose();const m=sign.material as T.MeshBasicMaterial;m.map?.dispose();m.dispose()}
  shown=text;sign=wallSign(gates[0]!,text,3.5,.62,-7,2.62,front+.22,['#fff8e6','#e9b44a','#23508a'])
 }
 refresh()
 const second=wallSign(gates[0]!,'바다 터널',1.9,.44,0,3.32,front+.24,['#23508a','#e9b44a','#fff8e6']);second.name='tunnel-sign'
 return {scene,refresh,light(){refresh()},aim:z=>1.15+1.05*T.MathUtils.smoothstep(-z,3.6,5.8),reveal:tunnelReveal,tick(t,visitor){
  const z=position();gates[0]!.visible=z>front+.9;gates[1]!.visible=z>back+.5
  accessories();waterClock.value=t;roomStaff(keeper,'aquarium',t,visitor);crew(t,visitor);show(t,z);swim(t,z);bubble(t)
 }}
}
