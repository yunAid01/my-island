import {roomStaff} from '../staff/work-motions.ts'
import * as T from 'three'
import {insectHelpers,insectRoom as plan} from '../../world/plaza/plaza-gardens.ts'
import {insects,bugSpec,legacyBugs} from '../../world/nature/insects.ts'
import {exhibitMotion,museumCase} from './insect-museum-motion.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {group} from '../pets/toys.ts'
import {wallSign} from '../shops/shop-room.ts'
import {type ShopScene} from '../shops/shop-goods.ts'
import {animalFigure} from '../people/animal-crew.ts'
import {bugModel} from '../wildlife/insect-model.ts'
import {daisy,rose,tulip} from '../flowers/flower-models.ts'
import {crown,greens,lathe} from './plants.ts'
import {daylight,drift,glowing,lawns,paved} from './room-kit.ts'
import {helpers} from './helpers.ts'
import {antHill,beetleRing,cocoons,dewWeb,hiding,wingWall} from './insect-corners.ts'
import {cabinet,stages} from './insect-cases.ts'

const {x:wide,z:deep}=plan,high=4.3,honey=0xf5b63c,wax=0xd98f26,cream=0xfff3d9
const at=(id:string)=>plan.stands.find(s=>s.id===id)!
function cell(k:Joiner,c:number,x:number,y:number,z:number,r:number,d:number){k.within(x,y,z,{rx:Math.PI/2},()=>lathe(k,c,0,0,0,[[0,0],[r,0],[r,d],[0,d]],6))}
// Walls of honeycomb: some cells sealed, some painted, some with a window.
function shell(k:Joiner){
 paved(k,wide,deep,[0xfdeccb,0xf9e0b4,0xfff4de,0xe9e6b8],0xc98f45,1)
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2,x=3.1*Math.cos(a),z=at('bloom').z+3.1*Math.sin(a);lathe(k,i%2?0xf5b63c:0xe4473f,x,.0,z,[[.34,0],[.34,.045],[0,.05]],6)}
 const side=(half:number)=>{
  k.box(cream,0,high/2,-.12,half*2,high,.2,undefined,0);k.box(wax,0,.14,.04,half*2,.28,.12);k.box(wax,0,high-.08,.02,half*2,.22,.2)
  const r=.62,n=Math.floor(half*2/(r*1.76));for(let j=0;j<4;j++)for(let i=0;i<=n;i++){const x=-half+.35+(i+(j%2)*.5)*r*1.76,y=.75+j*r*1.53;if(x>half-.3)continue
   const c=[0xffd978,0xffe9b0,0xffcf5c,0xfff4d6,0xbfe3c0,0xffc7b5][(i*5+j*7)%6]!;cell(k,honey,x,y,-.02,r,.07);cell(k,c,x,y,0,r*.84,.07)}
  k.tube(0x6fb352,.035,Array.from({length:17},(_,i)=>[-half+i*half/8,high-.35+.13*Math.sin(i*1.9),.12] as const),5);for(let i=0;i<Math.round(half*3);i++){const x=-half+.3+i*.66,y=high-.38+.12*Math.sin(i*1.6);k.ball(greens[i%4]!,x,y,.16,.17,.09,.06,{rz:i});if(i%2)rose(k,[0xffffff,0xffb3c8,0xffd45c][i%3]!,x+.12,y-.08,.2,1.05)}
 }
 k.within(0,0,-deep,{},()=>side(wide));for(const s of [-1,1])k.within(s*wide,0,0,{ry:-s*Math.PI/2},()=>side(deep))
}
function desk(k:Joiner){
 const s=at('keeper'),z=s.z+s.d-.4
 k.box(0xc98440,s.x,.5,z,s.w*2-.1,1,.7);k.box(cream,s.x,1.04,z,s.w*2+.1,.1,.86);for(let i=0;i<6;i++)cell(k,i%2?0xe4473f:honey,s.x+(i-2.5)*.54,.52,z+.33,.23,.05)
 // Jars with air holes, a net, a big open book of wings.
 for(let i=0;i<3;i++){const x=s.x-1.25+i*.4;lathe(k,0xcdeef5,x,1.09,z,[[0,0],[.14,0],[.15,.26],[.11,.31],[0,.31]],14);k.pole([0xe4473f,honey,0x5fae55][i]!,x,1.43,z,.13,.07);k.ball(0x6fb352,x,1.18,z,.08,.05,.08)}
 for(const e of [-1,1]){k.box(0xfffdf4,s.x+.65+e*.25,1.12,z+.05,.48,.05,.56,{rz:e*.08});k.ball(e>0?0xff9e24:0x579eff,s.x+.65+e*.25-.08,1.16,z+.02,.09,.012,.12,{ry:.5});k.ball(e>0?0xff9e24:0x579eff,s.x+.65+e*.25+.08,1.16,z+.02,.09,.012,.12,{ry:-.5})}
}
function train(k:Joiner){
 const s=at('caterpillar')
 for(let i=0;i<7;i++){const x=s.x+1.45-i*.62,y=.55+.1*Math.sin(i*1.5),c=[0x9fd457,0x74c06a,0xffd95a][i%3]!;k.ball(c,x,y,s.z,.44,.46,.5);k.ball(cream,x,y-.12,s.z+.3,.24,.2,.24);k.box(0xe4473f,x,y+.4,s.z,.34,.1,.5);for(const e of [-1,1]){k.ball(0xf08a4a,x,.12,s.z+e*.33,.12,.13,.13);k.pole(0x8a5a36,x,y+.55,s.z+e*.24,.025,.3)}}
 k.ball(0xf4d35e,s.x+2.05,.85,s.z,.56,.56,.54);for(const e of [-1,1]){k.ball(0xfffdf6,s.x+2.3+.02*e,1.0,s.z+.24+e*.17,.15,.17,.13);k.ball(0x2b2028,s.x+2.38+.02*e,1.0,s.z+.31+e*.17,.085,.1,.08);k.ball(0xf58d86,s.x+2.32,.72,s.z+.2+e*.3,.1,.07,.09);k.tube(0x3a2c36,.03,[[s.x+2.0,1.35,s.z+e*.16],[s.x+2.06,1.7,s.z+e*.24],[s.x+2.25,1.82,s.z+e*.28]],5);k.ball(0xe4473f,s.x+2.27,1.82,s.z+e*.28,.09)}
}
function tower(k:Joiner){
 const s=at('bloom');k.within(s.x,0,s.z,{},()=>{
  for(const [j,[r,y,c]] of ([[1.42,0,[0xff6f7d,0xffb3c8]],[1.05,.45,[0xffc83d,0xfff0a8]],[.7,.9,[0xc58af0,0xffffff]],[.38,1.35,[0x7fb8ff,0xffffff]]] as const).entries()){
   lathe(k,cream,0,y,0,[[r,0],[r+.03,.36],[r+.07,.42],[r-.03,.45],[0,.45]],32);const n=Math.round(r*15);for(let i=0;i<n;i++){const a=i/n*Math.PI*2+j;[tulip,daisy,rose][(i+j)%3]!(k,c[i%2]!,(r-.13)*Math.cos(a),y+.62+.05*(i%2),(r-.13)*Math.sin(a),1.5);if(i%2)k.ball(greens[i%4]!,(r-.12)*Math.cos(a),y+.46,(r-.12)*Math.sin(a),.16,.08,.13)}}
  crown(k,greens,0,1.8,0,7,.5,.08,.9,.4);k.ball(0xffd34f,0,2.05,0,.16);for(let i=0;i<9;i++)k.ball(0xff9fc0,.24*Math.cos(i*.698),2.04,.24*Math.sin(i*.698),.13,.05,.08,{ry:-i*.698})
 })
}
const pane=new T.MeshPhysicalMaterial({color:0xeafaff,transparent:true,opacity:.12,roughness:.05,depthWrite:false,side:T.DoubleSide})
export function insectRoomScene(donated:()=>readonly number[]):ShopScene{
 const scene=new T.Scene();scene.background=new T.Color(0xd98f26)
 const k=joiner(1613),root=group(scene);shell(k);desk(k);lawns(k,plan.stands.filter(s=>!/keeper|who|bloom/.test(s.id)),[0xa9d36a,0x94c862,0xb8da74],0xe0a03a);train(k);tower(k)
 const cases=insects.slice(0,legacyBugs).map((_,i)=>at('case'+i));cases.forEach((b,i)=>cabinet(k,b,stages[i]!));root.add(k.bake('insect-room'))
 for(const [i,[id,make]] of Object.entries({beetle:beetleRing,ants:antHill,hidden:hiding,wings:wingWall,cocoon:cocoons,web:dewWeb}).entries()){const j=joiner(1620+i);make(j,at(id));root.add(j.bake('corner-'+id))}
 const crew=helpers(root,insectHelpers,(f,h,t,visitor)=>roomStaff(f,'insectarium',t,visitor,Number(h.id.slice(3))*2.7))
 for(const [id,text] of [['beetle','장수풍뎅이 씨름장'],['ants','개미집 속 구경'],['hidden','숨은 곤충 찾기'],['wings','나비 날개 사진'],['cocoon','번데기 방'],['web','이슬 거미줄']] as const){const b=at(id),q=wallSign(root,text,1.7,.38,b.x,.3,b.z+b.d+.07,['#fff8e6','#e0a03a','#6b4426']);q.rotation.x=-.18}
 for(const b of cases){const g=new T.Mesh(new T.BoxGeometry(b.w*2-.1,2.4,b.d*2-.1),pane);g.position.set(b.x,1.72,b.z);g.renderOrder=6;scene.add(g)}
 const bugs=insects.map((_,i)=>{const root=new T.Group();root.name='museum-bug-'+i;root.visible=false;scene.add(root);let model:ReturnType<typeof bugModel>|undefined;return {root,groundOffset:NaN,flap(t:number){if(!model){model=bugModel(i);root.add(model.root)}model.flap(t)}}})
 const night=cases[4]!,cave=cases[5]!
 const sparkLayer=new T.Group();scene.add(sparkLayer);sparkLayer.visible=false;const sparks=drift(sparkLayer,new T.SphereGeometry(1,8,6),glowing(0xd8ff6a,2.2),18,(o,i,t)=>{o.position.set(cave.x+(cave.w-.4)*Math.sin(i*2.4+t*.13),1.0+1.3*((i*.618)%1)+.1*Math.sin(t+i),cave.z+(cave.d-.4)*Math.cos(i*1.7+t*.1));o.scale.setScalar(.045*(.35+.65*Math.max(0,Math.sin(t*1.7+i*1.9))))})
 const stars=drift(scene,new T.SphereGeometry(1,6,5),glowing(0xcfe6ff,1.8),14,(o,i,t)=>{o.position.set(night.x+(night.w-.3)*Math.sin(i*2.1),1.4+1.2*((i*.381)%1),night.z-.2+.5*Math.cos(i*3));o.scale.setScalar(.03*(.4+.6*Math.abs(Math.sin(t*1.2+i))))})
 const {lamp,light}=daylight(scene,wide,deep,0xfffaf0,0xe6b97a);lamp(0x9fe070,9,6,cave.x,2.2,cave.z+.6);lamp(0x7f9fff,11,6,night.x,2.2,night.z+.6);lamp(0xffd9a0,8,9,at('keeper').x,3.2,13.6);lamp(0xffc9d8,6,7,0,3.4,at('bloom').z+2);lamp(0xffb870,7,7,at('ants').x,2.6,at('ants').z+1.4);lamp(0xcfe6ff,6,6,at('web').x,2.8,at('web').z+1)
 cases.forEach((b,i)=>{wallSign(root,["나비관","벌관","물가 곤충관","딱정벌레관","밤의 날개관","빛나는 곤충관"][i]!,1.75,.36,b.x,2.98,b.z+b.d+.06,['#fffaf0','#'+stages[i]!.frame.toString(16).padStart(6,'0'),'#5a3a2a']).name='case-name-'+i})
 wallSign(root,'꾸익 곤충원',3,.6,0,3.55,-deep+.2,['#fff6df','#f2b63f','#7a2f2c'])
 const waiting=cases.map((b,i)=>{const card=wallSign(root,'준비 중\n'+insects[i]!.place,1.5,.6,b.x,1.35,b.z+b.d+.05,['#fffdf6','#c9a26a','#7a5a3a']);return card})
 const s=at('keeper'),keeper=animalFigure(root,'frog');keeper.model.position.set(s.x,.24,s.z-.35)
 return {scene,light,tick(t,visitor){
  roomStaff(keeper,'insectarium',t,visitor);crew(t,visitor);stars(t);const here=donated();sparkLayer.visible=here.some(i=>museumCase(i)===5);if(sparkLayer.visible)sparks(t);waiting.forEach((card,i)=>card.visible=!here.some(id=>museumCase(id)===i))
  bugs.forEach((bug,i)=>{const home=here.includes(i),extra=bugSpec(i),b=cases[museumCase(i)]!;bug.root.visible=home;if(!home)return
   const motion=exhibitMotion(i,t,b.w,b.d);bug.root.scale.setScalar(extra?.68:1.0);bug.root.rotation.set(motion.pitch,motion.yaw,0);bug.flap(t*motion.rate);bug.root.position.set(b.x+motion.x,motion.y,b.z+motion.z);bug.root.userData.species=insects[i]!.name
   if(motion.grounded){if(!Number.isFinite(bug.groundOffset)){bug.root.updateMatrixWorld(true);bug.groundOffset=motion.y-new T.Box3().setFromObject(bug.root).min.y}bug.root.position.y+=bug.groundOffset}})
 }}
}
