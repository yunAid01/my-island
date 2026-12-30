import * as T from 'three'
import {gardenHelpers,gardenRoom as plan} from '../../world/plaza/plaza-gardens.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {group} from '../pets/toys.ts'
import {wallSign} from '../shops/shop-room.ts'
import {breathe,type ShopScene} from '../shops/shop-goods.ts'
import {animalFigure} from '../people/animal-crew.ts'
import {bugModel} from '../wildlife/insect-model.ts'
import {bubbles,surface,waterClock} from '../harbor-town/aquarium-water.ts'
import {crown,greens,lathe,orchid} from './plants.ts'
import {alpine,fountain,hydrangeas,mapleGarden,tulips} from './garden-far.ts'
import {helpers} from './helpers.ts'
import {gardenDesk,gardenDeskWork,gardenHelperWork} from './garden-work.ts'
import {gardenInteriorControl,type GardenLink} from './garden-interior-control.ts'
import {gardenInteriorPlants} from './garden-interior-plants.ts'
import {daylight,drift,glowing,paved,lawns,pathway,type Bed} from './room-kit.ts'
import {fruits,snappers,sunny,topiary} from './garden-more.ts'
import {desert,moonlit,orchids,pond,rainforest,roses} from './garden-beds.ts'

const iron=0xfdfaf2,sage=0x8fc3a4,{x:wide,z:deep}=plan,high=4.2
const at=(id:string)=>plan.stands.find(s=>s.id===id)!
// White iron and glass on three sides, open to the camera like every room.
function shell(k:Joiner,scene:T.Scene){
 paved(k,wide,deep,[0xf4e6d0,0xeadbc2,0xf9efdd,0xe3e6cf],0xcdb998)
 pathway(k,[...[0,1,2,3].map(i=>[.2*Math.sin(i*1.3),14.6-i*1.25] as const),...[-1,1].flatMap(e=>Array.from({length:19},(_,i)=>[e*(7.9+.2*Math.sin(i*1.4)),10-i*1.2] as const)),...[-1,1].flatMap(e=>Array.from({length:5},(_,i)=>[e*(1.4+i*1.35),10.3+.15*Math.sin(i*2)] as const)),...Array.from({length:5},(_,i)=>[.2*Math.sin(i),9-i*1.2] as const),...Array.from({length:7},(_,i)=>[.2*Math.sin(i),-3.6-i*1.25] as const)],0xfaf0da,0xd6c3a2)
 const side=(half:number)=>{
  k.box(0xe5d5b8,0,.3,-.06,half*2,.66,.24);k.box(iron,0,.66,0,half*2,.09,.34);k.box(iron,0,high,0,half*2,.18,.2);k.box(iron,0,2.55,0,half*2,.07,.08)
  const n=Math.round(half*2/1.5);for(let i=0;i<=n;i++){const x=-half+i*half*2/n;k.box(iron,x,high/2+.3,0,.1,high-.6,.12);if(i<n){const g=new T.TorusGeometry(half/n,.035,5,18,Math.PI);k.put(g,iron,x+half/n,high-.72,0);g.dispose();k.ball(sage,x+half/n,high-.32,.03,.12)}}
 }
 k.within(0,0,-deep,{},()=>side(wide));for(const s of [-1,1])k.within(s*wide,0,0,{ry:-s*Math.PI/2},()=>side(deep))
 // Outside: a soft wood in the evening haze, seen through the panes.
 const sky=new T.MeshBasicMaterial({color:0xcdeee4}),wood=new T.MeshBasicMaterial({color:0xa9d8b4})
 for(const [w,x,z,ry] of [[wide*2,0,-deep-.3,0],[deep*2,-wide-.3,0,Math.PI/2],[deep*2,wide+.3,0,-Math.PI/2]] as const){
  const pane=new T.Mesh(new T.PlaneGeometry(w,high),sky);pane.position.set(x,high/2,z);pane.rotation.y=ry;scene.add(pane)
  const s=new T.Shape();s.moveTo(-w/2,0);for(let i=0;i<=40;i++)s.lineTo(-w/2+w*i/40,1.5+.35*Math.abs(Math.sin(i*.9))+.3*Math.sin(i*.37));s.lineTo(w/2,0);const m=new T.Mesh(new T.ShapeGeometry(s),wood);m.position.set(x,.2,z);m.rotation.y=ry;m.translateZ(.05);scene.add(m)
 }
 return sky
}
function desk(k:Joiner){
 const s=at('keeper'),z=s.z+s.d-.4
 // The existing desk stand also contains the keeper's real wood floor riser.
 k.box(0xc29b72,s.x+gardenDesk.keeperX,gardenDesk.platformHeight/2,s.z+gardenDesk.keeperZ,1.26,gardenDesk.platformHeight,.88)
 k.box(0xb98357,s.x,.5,z,s.w*2-.1,1,.7);k.box(0xf4e4c4,s.x,1.03,z,s.w*2+.1,.09,.86);for(let i=0;i<8;i++)k.box(i%2?sage:0xa9d3b8,s.x+(i-3.5)*.4,.52,z+.36,.37,.8,.04)
 // Seedlings in a tray, seed packets, a watering can.
 k.box(0x7a5238,s.x-.95,1.14,z,1.0,.12,.5);for(let i=0;i<10;i++){const x=s.x-1.33+(i%5)*.19,q=z-.12+Math.floor(i/5)*.24;k.pole(0x5fae55,x,1.27,q,.012,.16);for(const e of [-1,1])k.ball(0x7cc35a,x+e*.045,1.36,q,.05,.02,.035,{rz:e*.5})}
 for(let i=0;i<4;i++)k.box([0xf0607f,0xffc83d,0x7fb8e6,0xa98be8][i]!,s.x+.2+i*.2,1.2,z+.05,.16,.24,.03,{rx:-.2});
 lathe(k,0x4fa3a8,s.x+1.3,1.08,z,[[.17,0],[.19,.1],[.15,.28],[.1,.3]],16);k.tube(0x4fa3a8,.03,[[s.x+1.43,1.15,z],[s.x+1.62,1.3,z+.06],[s.x+1.7,1.45,z+.1]],6)
}
function hanging(k:Joiner){
 // Baskets of trailing flowers from the front beams.
 for(const [i,[x,z]] of ([[-14.2,9.6],[14.2,9.6],[-14.2,3.3],[14.2,3.3],[-14.2,-3.3],[14.2,-3.3],[-14.2,-9.9],[14.2,-9.9],[-3.9,-15.3],[3.9,-15.3]] as const).entries()){
  k.pole(iron,x,3.6,z,.015,1.1);lathe(k,0xa9744a,x,2.8,z,[[.05,0],[.24,.08],[.32,.28],[.26,.28]],16);crown(k,greens,x,3.05,z,11,.62,.08,.35,1.5)
  for(let j=0;j<4;j++)orchid(k,x,2.95,z,[0xff9fc6,0xffd45c,0xc58af0,0xffffff][(i+j)%4]!,0xf0607f,.75,j*1.57)
 }
}
const beds:Record<string,(k:Joiner,b:Bed)=>void>={rose:roses,desert,pond,moon:moonlit,orchid:orchids,alpine,hydrangea:hydrangeas,sun:sunny,tulip:tulips,fountain,topiary,maple:mapleGarden,fruit:fruits,snap:snappers,fall:rainforest}
export function gardenRoomScene(link?:GardenLink,notice:(text:string)=>void=()=>{}):ShopScene{
 const scene=new T.Scene();scene.background=new T.Color(0x8fc3a4)
 const root=group(scene),k=joiner(1511),sky=shell(k,scene);desk(k);hanging(k);lawns(k,plan.stands.filter(s=>!/keeper|who/.test(s.id)),[0x9ccf74,0x8cc46c,0xa9d67c],0xd8c6a0);root.add(k.bake('garden-room'))
 // Each bed is its own piece, so the ones behind you are never drawn.
 for(const [i,[id,plant]] of Object.entries(beds).entries()){const j=joiner(1512+i);plant(j,at(id));root.add(j.bake('bed-'+id))}
 const p=at('pond'),f=at('fall');surface(scene,p.x,.47,p.z,p.w*2-.5,p.d*2-.5);surface(scene,f.x,.45,f.z+.25,f.w*2-.4,f.d*2-1)
 // The fall: streaks sliding down a clear sheet, foam where it lands.
 const water=new T.Mesh(new T.PlaneGeometry(1.0,2.5,1,12),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:waterClock},vertexShader:'varying vec2 v;void main(){v=uv;vec3 p=position;p.z+=.5*(1.-uv.y)-.42*uv.y*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying vec2 v;uniform float time;void main(){float s=sin(v.x*38.+sin(v.y*9.+time*3.)*.7)*.5+.5,f=sin(v.y*22.+time*9.+v.x*13.)*.5+.5;float e=smoothstep(0.,.09,v.x)*smoothstep(1.,.91,v.x);gl_FragColor=vec4(mix(vec3(.42,.8,.92),vec3(1.),s*.45+f*.35),(.62+.3*s*f)*e);}'}))
 water.position.set(f.x,1.62,f.z-.1);water.renderOrder=5;scene.add(water)
 const foam=drift(scene,new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.8}),16,(o,i,t)=>{const u=(t*.7+i*.37)%1;o.position.set(f.x+.55*Math.sin(i*2.4),.42+.16*Math.sin(u*Math.PI),f.z+.42+.3*u);o.scale.setScalar(.07+.08*Math.sin(u*Math.PI))})
 // Spores over the mushrooms, petals falling by the roses.
 const m=at('moon'),r=at('rose')
 const spores=drift(scene,new T.SphereGeometry(1,6,5),glowing(0x9fe8ff,1.6),26,(o,i,t)=>{const u=(t*.09+i*.137)%1;o.position.set(m.x+2.1*Math.sin(i*2.4)+.15*Math.sin(t+i),.5+2.3*u,m.z+1.5*Math.cos(i*1.7));o.scale.setScalar(.035*Math.sin(u*Math.PI))})
 const petals=drift(scene,new T.SphereGeometry(1,6,4),new T.MeshStandardMaterial({color:0xff9fb8,roughness:.8}),14,(o,i,t)=>{const u=(t*.08+i*.171)%1;o.position.set(r.x+2*Math.sin(i*2.1)+.3*Math.sin(t*.9+i),2.9-2.8*u,r.z+1.1*Math.cos(i*3.3)+.2*Math.cos(t+i));o.rotation.set(t+i,t*.7,i);o.scale.set(.07,.015,.05)})
 const c=at('fountain'),jets=drift(scene,new T.SphereGeometry(1,7,5),new T.MeshStandardMaterial({color:0xe6fbff,emissive:0x8fe0f5,emissiveIntensity:.35,transparent:true,opacity:.85,roughness:.1}),72,(o,i,t)=>{const u=(t*.55+i*.0917)%1,a=(i%12)*Math.PI/6,r=1.55*u;o.position.set(c.x+r*Math.cos(a),2.35+1.5*u-3.3*u*u,c.z+r*Math.sin(a));o.scale.set(.05,.05+.05*u,.05)})
 const cold=at('alpine'),flakes=drift(scene,new T.SphereGeometry(1,6,4),glowing(0xffffff,.6),30,(o,i,t)=>{const u=(t*.07+i*.173)%1;o.position.set(cold.x+2.2*Math.sin(i*2.1)+.2*Math.sin(t+i),3.2-2.8*u,cold.z+1.6*Math.cos(i*3.3));o.scale.setScalar(.035)})
 const mill=at('tulip'),sails=group(scene);sails.position.set(mill.x+1.35,1.78,mill.z-.06);{const q=joiner(1590);for(let i=0;i<4;i++)q.within(0,0,0,{rz:i*Math.PI/2+.4},()=>{q.box(0x8a5c40,0,.42,0,.05,.84,.05);q.box(0xfffaf0,.13,.5,0,.22,.62,.025);for(let j=0;j<3;j++)q.box(0xe4573f,.13,.3+j*.2,.02,.22,.03,.02)});q.ball(0xffd45c,0,0,.04,.1,.1,.07);sails.add(q.bake('mill-sails'))}
 const crew=helpers(root,gardenHelpers,gardenHelperWork)
 const bubble=bubbles(scene,[[p.x-1.9,p.z+1.2,1.0]])
 const wings=[0,4,2].map((kind,i)=>({kind,i,bug:bugModel(kind)}));for(const w of wings){w.bug.root.name='garden-guest';scene.add(w.bug.root)}
 const {lamp,light}=daylight(scene,wide,deep,0xf4fff4,0xa8c79a);lamp(0x7fb8ff,16,7,m.x,2.4,m.z+.4);lamp(0xffd9a0,7,8,r.x,3,r.z);lamp(0xffe0b0,7,8,-10.6,3,13.6);lamp(0xff9fd0,6,6,at('orchid').x,2.8,at('orchid').z+.6);lamp(0xbfe6ff,7,7,at('alpine').x,2.6,at('alpine').z);lamp(0xffb070,6,7,at('maple').x,2.8,at('maple').z)
 for(const [id,text,...colors] of [['desert','사막 정원','#fff3d6','#d9874a','#8a4a2a'],['pond','연꽃 연못','#e6f7f4','#3f9aa8','#1f5f6e'],['moon','달빛 버섯 정원','#e6e8ff','#6a72c9','#343a7a'],['orchid','난초 정원','#fff0f7','#d86fa3','#8a2f62'],['fall','열대 우림','#eefbe6','#4f9a57','#24603a'],['rose','장미 계단','#fff0f0','#e0607a','#9a2f4a'],
  ['fruit','과일나무 정원','#fff8d8','#e8a83a','#8a5a1a'],['snap','벌레잡이 정원','#f0fbe0','#7aa83a','#46661a'],['sun','해바라기 언덕','#fffbe0','#e8b14a','#7a5a14'],['tulip','튤립 들판','#fff3f6','#f0709a','#9a2f5a'],['alpine','눈꽃 고산 정원','#f2f9ff','#7d9fcf','#34527f'],['hydrangea','수국 언덕','#f1f0ff','#8088e0','#3f468f'],['maple','단풍 연못 정원','#fff3e8','#e0603a','#8a3418'],['fountain','소원 분수','#fffbe8','#e8b14a','#7a5a14'],['topiary','꾸익이 토피어리','#f0fbe9','#5fae55','#2f6a35']] as const){const b=at(id),s=wallSign(root,text,1.5,.38,b.x,.28,b.z+b.d+.07,[...colors]);s.rotation.x=-.18}
 wallSign(root,'꾸익 식물원',3.2,.62,0,3.78,-deep+.32,['#fffaf0','#8fc3a4','#2f7a62'])
 const s=at('keeper'),keeper=animalFigure(root,'fawn');keeper.model.position.set(s.x+gardenDesk.keeperX,gardenDesk.platformHeight,s.z+gardenDesk.keeperZ);const work=gardenDeskWork(root,keeper,s)
 const planting=link&&gardenInteriorControl(link,notice),renderPlants=link&&gardenInteriorPlants(scene,link.stock)
 const day=new T.Color(0xcdeee4),dusk=new T.Color(0x3d5688)
 return {scene,...(planting?{openGarden:planting.open,floorPrompt:planting.prompt,floorAction:planting.action,floorBlocked:planting.blocked,clearFloor:planting.clear}:{}),light(now){light(now);sky.color.copy(day).lerp(dusk,.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,(scene.userData.night as number|undefined)??0))))},tick(t,visitor){
  renderPlants?.();waterClock.value=t;breathe(keeper,t);work(t,visitor);crew(t,visitor);jets(t);flakes(t);sails.rotation.z=t*.5;foam(t);spores(t);petals(t);bubble(t)
  for(const {bug,i} of wings){const a=t*(.32+.07*i)+i*2.1;bug.root.position.set((i-1)*8+2.3*Math.cos(a),1.9+.35*Math.sin(a*2.3),2+5*Math.sin(a*.9));bug.root.rotation.set(.15,Math.atan2(-2.3*Math.sin(a),4.5*Math.cos(a*.9)),0);bug.flap(t)}
 }}
}
