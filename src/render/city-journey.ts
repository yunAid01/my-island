import * as T from 'three'
import {kit,signBoard,type Kit} from './city-kit.ts'
import {carGap,carLength,cityTrain,panTop} from './city-train.ts'
import {islandGround,islandHeight,mountainRange,movingSea,ricePaddies,type Flat} from './journey-scenery.ts'

// The rail trip between 꾸익역 and 미래도시 중앙역, staged like a voyage:
// a country platform, island fields, a long viaduct over the sea and the
// city skyline with its vaulted station. The line runs along +x.
const {sin,cos,PI,min,max}=Math
export const journeyLength=262,journeySeconds=12
const country=6,cityStop=journeyLength-8,coastA=92,coastB=176
const grass=0x9ccb84,field=0xb7a05f,soil=0x9c7a52,ballast=0x9a948a,sleeper=0x8f8a83,rail=0xb9c3ca
const wood=0x9a6a48,ink=0x2f4a5c,trim=0xeef3f1,stone=0xc9c3b6,leaf=0x4f9b62
const railTop=.42

function track(k:Kit,x0:number,x1:number){
 const len=x1-x0,cx=(x0+x1)/2
 k.box(ballast,cx,.12,0,len,.24,3.2)
 for(const s of [-1,1])k.box(0x8c867c,cx,.06,s*1.9,len,.12,.7,0,s*.25)
 for(let x=x0+.3;x<x1;x+=.62)k.box(sleeper,x,.27,0,.24,.08,2.3)
 for(const s of [-.72,.72]){k.box(0x6d747a,cx,.32,s,len,.06,.14);k.box(rail,cx,.39,s,len,.06,.07)}
}
function catenary(k:Kit,x0:number,x1:number){
 for(let x=x0;x<=x1;x+=14){
  k.box(stone,x,.3,-2.75,.5,.6,.5)
  k.box(0x8a98a4,x,2.4,-2.75,.16,4.4,.22)
  k.box(0x8a98a4,x,4.25,-1.4,.08,.08,2.8)
  k.box(0x8a98a4,x,3.75,-1.1,.05,.05,2.2,0,.2)
  k.cyl(0xe7e1d0,x,4.05,-.15,.06,.22,8)
 }
 for(let x=x0;x<x1;x+=14){
  // Messenger wire sags between masts; droppers hold the contact wire level.
  for(let i=0;i<7;i++){const u=(i+.5)/7,y=4.05-.32*sin(u*PI);k.box(0x4b5964,x+u*14,y,0,14/7+.02,.025,.025)}
  for(let i=1;i<7;i++){const u=i/7;k.box(0x4b5964,x+u*14,(4.05-.32*sin(u*PI)+panTop+railTop)/2,0,.015,4.05-.32*sin(u*PI)-panTop-railTop,.015)}
  k.box(0x3b4650,x+7,panTop+railTop,0,14,.03,.03)
 }
}
function fence(k:Kit,x0:number,x1:number,z:number){
 for(let x=x0;x<=x1;x+=2.2)k.box(wood,x,.45,z,.1,.9,.1)
 for(const y of [.35,.75])k.box(0xb68a62,(x0+x1)/2,y,z,x1-x0,.07,.05)
}
function tree(k:Kit,x:number,z:number,s:number,kind:number,y=0){
 k.cyl(0x8a6542,x,y+.85*s,z,.17*s,1.7*s,7,.75)
 if(kind%3===2){for(let i=0;i<3;i++)k.cyl(0x3f8a5e,x,y+(1.6+i*1.1)*s,z,(1.4-i*.38)*s,1.5*s,8,.05);return}
 const c=kind%3===1?[0xf4a6bd,0xf8c3d2]:[leaf,0x5fae6c]
 k.ball(c[0]!,x,y+2.6*s,z,1.3*s,1.1*s,1.3*s,9);k.ball(c[1]!,x+.6*s,y+2.3*s,z+.4*s,.85*s,.75*s,.85*s,8);k.ball(c[0]!,x-.2*s,y+3.3*s,z-.2*s,.75*s,.65*s,.75*s,8)
}
// Ground that must stay level: the line, crop fields, paddies, the crossing lane and the station yard.
const flats:readonly Flat[]=[{x0:-95,x1:coastA,z0:-6,z1:6},{x0:5,x1:87,z0:-37,z1:-7},{x0:6,x1:64,z0:9,z1:38},{x0:71,x1:77,z0:-24,z1:24},{x0:-6,x1:16,z0:-2,z1:11}]
const ground=(x:number,z:number)=>islandHeight(x,z,coastA,flats)
const rand=(i:number)=>((sin(i*12.9898+4.1)*43758.5453)%1+1)%1

function island(k:Kit,root:T.Object3D){
 // Island ground ends at a cliff and a pale beach before the sea viaduct.
 root.add(islandGround(-95,coastA-1,-110,110,coastA,flats))
 root.add(ricePaddies(10,13,5,3,7.6))
 k.box(0xe9d7a8,coastA-2,-.6,0,6,1.2,160)
 k.box(0xb59a7a,coastA+1.4,-2,0,2.4,3.2,160)
 // Fields north of the line: alternating crop strips with furrows.
 for(let i=0;i<9;i++){
  const x=10+i*8.6,c=i%3===0?field:i%3===1?0x8fbf5e:soil
  k.box(c,x,.03,-22,8,.06,26)
  for(let r=0;r<6;r++)k.box(i%3===1?0x6fa148:0x8a6a45,x,.07,-33+r*4.2,7.6,.04,.35)
 }
 for(let i=0;i<8;i++)k.cyl(0xe7c46a,14+i*9,.6,-11-rand(i)*4,.6,1.1,12,1,0,PI/2,0)
 // A farmhouse with a gabled roof, chimney, door and a picket fence.
 const fx=58,fz=-14
 k.box(0xfff1dc,fx,1.3,fz,5,2.6,4)
 for(const s of [-1,1])k.box(0xc8563f,fx,3,fz+s*1.12,5.5,.18,2.5,0,s*.62)
 k.box(0xfff1dc,fx,3,fz,5,.8,.8)
 k.box(0xa86a4a,fx+1.6,3.5,fz-.6,.5,1.2,.5)
 k.box(0x7a5238,fx,.9,fz+2.03,.9,1.8,.06)
 for(const s of [-1,1]){k.box(0x58809a,fx+s*1.5,1.5,fz+2.03,.9,.8,.05);k.box(0x5aa09a,fx+s*1.5,1.5,fz+2.06,.98,.06,.03)}
 fence(k,fx-4,fx+4,fz+4.4)
 // Level crossing: a lane over the line, crossbucks and lifted barriers.
 const lx=74
 k.box(0xd2c2a2,lx,.05,0,4,.08,40)
 for(const s of [-1,1]){
  const z=s*3.6
  k.cyl(ink,lx+s*2.6,1.4,z,.07,2.8,8)
  for(const r of [-.7,.7])k.box(trim,lx+s*2.6,2.55,z,.9,.14,.03,0,0,r)
  for(const q of [-1,1])k.ball(0xe8585a,lx+s*2.6+q*.22,2.1,z+s*.06,.09,.09,.05,6)
  k.box(0xffffff,lx+s*2.6,2.6,z+s*.4,.08,2.6,.08,0,0,s*.2)
 }
 fence(k,-30,lx-4,6.5);fence(k,lx+4,coastA-5,6.5)
 for(let i=0;i<46;i++){
  const x=-30+rand(i)*118,z=i%2?15+rand(i+9)*30:-38-rand(i+3)*34
  if(Math.abs(x-lx)<5||Math.abs(x-fx)<6&&Math.abs(z-fz)<6)continue
  if(x>5&&x<65&&z>8&&z<40)continue
  tree(k,x,z,.8+rand(i+5)*.6,i,ground(x,z)-.1)
 }
 for(let i=0;i<60;i++){const x=-30+rand(i+40)*34,z=8+rand(i+70)*16;k.ball([0xf27e8a,0xffd56a,0xfff4e2,0xb38ae8][i%4]!,x,ground(x,z)+.15,z,.18,.12,.18,6)}
 // Hills and snow-capped peaks give the island a horizon.
 root.add(mountainRange(-90,260,-118,56,30))
 // 꾸익역: low platform, canopy on posts, bench, flower tubs and the sign.
 const px=country
 k.box(stone,px,.45,2.9,16,.9,2.6)
 k.box(0xffd36a,px,.91,1.75,16,.02,.14)
 k.box(0x367f82,px,3.3,3.1,9,.18,2.6)
 for(const s of [-1,1])for(const q of [-3.6,3.6])k.cyl(0xffeed6,px+q,2.1,3.1+s*.9,.09,2.4,8)
 k.box(wood,px-2,1.35,3.6,1.8,.08,.45)
 for(const s of [-1,1])k.box(ink,px-2+s*.8,1.15,3.6,.06,.45,.4)
 for(const q of [2.6,7]){k.cyl(0xb86a48,px+q,1.2,3.75,.35,.6,10);k.ball(0xf27e8a,px+q,1.6,3.75,.38,.3,.38,8)}
 signBoard(root,'꾸익역',px,2.7,4.42,2.4,0)
 // Hanging name boards face along the platform; a timber station house sits behind it.
 for(const [q,ry] of [[-3.6,-PI/2],[3.6,PI/2]] as const){
  k.box(ink,px+q,3.05,3.1,.04,.4,.04)
  signBoard(root,'꾸익역 · 미래도시행',px+q+(ry<0?-.03:.03),2.7,3.1,1.8,ry)
 }
 k.box(0xfff0d0,px,3.42,3.1,9.2,.08,2.7)
 for(let i=0;i<4;i++){k.box(ink,px-3+i*2,3.18,3.1,.03,.18,.03);k.ball(0xfff1c2,px-3+i*2,3.02,3.1,.14,.14,.14,8)}
 for(let x=px-7.5;x<px+8;x+=.5)k.box(0xffd36a,x,.915,2.05,.36,.02,.36)
 const hx=px+3.5,hz=7.2
 k.box(0xfff1dc,hx,1.95,hz,5.4,2.2,3)
 k.box(stone,hx,.9,hz,5.6,.2,3.2)
 for(const sd of [-1,1])k.box(0xc8563f,hx,3.45,hz+sd*.85,6,.16,2.1,0,sd*.6)
 k.box(0xfff1dc,hx,3.4,hz,5.4,.9,.6)
 k.box(0x7a5238,hx-1.4,1.9,hz-1.53,.9,1.8,.06)
 k.box(0x58809a,hx+.6,2.15,hz-1.53,1.4,.8,.05);k.box(0xfff4e2,hx+.6,1.7,hz-1.6,1.6,.08,.24)
 k.box(0x367f82,hx+.6,2.75,hz-1.56,1.6,.16,.05)
 for(const x of [px-7,px+7.2]){k.cyl(ink,x,2,4,.07,2.4,8);k.box(ink,x,3.25,3.75,.06,.06,.5);k.ball(0xfff1c2,x,3.15,3.5,.18,.18,.18,8)}
 const mill=new T.Group();mill.position.set(40,0,-24);root.add(mill)
 return mill
}

function seaCrossing(k:Kit,root:T.Object3D){
 const piers:[number,number][]=[];for(let x=coastA+6;x<coastB;x+=9)piers.push([x,0])
 piers.push([130,-34])
 const water=movingSea(700,500,journeyLength/2,-3.2,[coastA+1,coastB],piers)
 root.add(water.sea)
 // Viaduct deck with parapets, piers and arches rising out of the water.
 const len=coastB-coastA,cx=(coastA+coastB)/2
 k.box(0xd9d2c2,cx,-.4,0,len+2,.8,4.6)
 for(const s of [-1,1]){k.box(0xe8e2d4,cx,.45,s*2.2,len+2,.5,.22);for(let x=coastA;x<=coastB;x+=3)k.box(0xd9d2c2,x,.75,s*2.2,.3,.12,.3)}
 for(let x=coastA+6;x<coastB;x+=9){
  k.cyl(0xc9c3b6,x,-2.1,0,1.2,2.6,12,.8)
  k.box(0xc9c3b6,x,-.95,0,1.6,.3,4.4)
  const arc=new T.TorusGeometry(4.5,.4,6,18,PI);k.geo(arc,0xd9d2c2,x+4.5,-5.3,1.9);k.geo(arc,0xd9d2c2,x+4.5,-5.3,-1.9)
 }
 for(let x=coastA+9;x<coastB;x+=18){k.cyl(ink,x,1.6,2.2,.06,2.2,8);k.ball(0xfff1c2,x,2.8,2.2,.22)}
 // A lighthouse rock, sailboats and buoys mark the open water.
 k.ball(0x8b8a84,130,-3.4,-34,6,3,4,8);k.ball(0x9b9890,133,-3,-32,3,2.5,3,8)
 for(let i=0;i<4;i++)k.cyl(i%2?0xe8585a:0xfaf7ef,130,-1+i*1.4,-34,1-i*.1,1.4,14,.92)
 k.cyl(0xfff6d0,130,4.5,-34,.6,1,10);k.cyl(0xe8585a,130,5.3,-34,.75,.5,10,.1)
 for(const [x,z,c] of [[112,-46,0xe8585a],[150,28,0x3f9e98],[165,-60,0xffd36a]] as const){
  k.box(0xfaf7ef,x,-2.8,z,3,.6,1.1);k.box(c,x,-2.55,z,3.1,.12,1.15)
  k.cyl(0x8a6542,x,0,z,.06,5,6)
  k.box(0xfffdf6,x+.7,0,z,1.4,4,.03,0,0,.0);k.box(0xfffdf6,x-.5,-.5,z,.9,3,.03)
 }
 for(let i=0;i<6;i++)k.cyl(i%2?0xe8585a:0xffd36a,coastA+10+i*12,-2.9,i%2?9:-9,.3,.7,8,.4)
 return water.time
}

function city(k:Kit,root:T.Object3D){
 k.box(0xdcd6cb,(coastB+journeyLength+60)/2,-.5,0,journeyLength+60-coastB,1,160)
 k.box(0xb9b2a4,coastB,-1.9,0,1,3,160)
 // Skyline: towers rise toward the station, each with window bands.
 for(let i=0;i<30;i++){
  const side=i%2?1:-1,x=coastB+8+(i>>1)*6.2+rand(i)*3,z=side*(12+rand(i+1)*30)
  const h=6+(x-coastB)*.22+rand(i+2)*10,w=4+rand(i+3)*4,c=[0x9fb8cc,0xb8c9d6,0xa9c3c9,0xc2cbd8,0xd8c4ae][i%5]!
  k.box(c,x,h/2,z,w,h,w)
  for(let y=1.6;y<h-.6;y+=1.43)k.box(0xe3edf1,x,y,z,w+.04,.1,w+.04)
  for(let y=2.2;y<h-.6;y+=1.43)k.box(0x6a90aa,x,y,z,w+.02,.5,w*.7)
  k.box(0x385768,x,h+.3,z,w*.6,.6,w*.6)
 }
 // Vaulted station shed over the arrival platform.
 const x0=cityStop-14,x1=cityStop+12,cx=(x0+x1)/2
 k.box(stone,cx,.45,2.9,x1-x0,.9,2.6);k.box(0xffd36a,cx,.91,1.75,x1-x0,.02,.14)
 k.box(stone,cx,.45,-2.9,x1-x0,.9,2.6)
 const vault=new T.CylinderGeometry(6,6,x1-x0,24,1,true,-PI/2,PI);vault.rotateZ(PI/2)
 const shed=new T.Mesh(vault,new T.MeshStandardMaterial({color:0xbfe3ee,roughness:.15,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false}))
 shed.position.set(cx,1.6,0);shed.scale.set(1,.75,1);root.add(shed)
 for(let x=x0;x<=x1;x+=3.25){const arc=new T.TorusGeometry(6,.1,4,24,PI);arc.rotateY(PI/2);k.geo(arc,trim,x,1.6,0,1,.75,1)}
 for(const s of [-1,1])k.box(trim,cx,1.6,s*6,x1-x0,.16,.16)
 signBoard(root,'미래도시 중앙역',cityStop,3.2,1.6,4,0,'#20405a','#fff4d7')
 for(let x=x0+2;x<x1;x+=6)k.box(wood,x,1.35,3.6,1.6,.08,.45)
}

export function cityJourney(){
 const scene=new T.Scene()
 scene.background=new T.Color(0xbfe8f2);scene.fog=new T.Fog(0xbfe8f2,70,190)
 const sky=new T.HemisphereLight(0xfff7e7,0xa8c6d8,2.1),sun=new T.DirectionalLight(0xffead5,2.3)
 sun.position.set(-20,40,30);scene.add(sky,sun)
 const k=kit()
 const mill=island(k,scene),seaTime=seaCrossing(k,scene);city(k,scene)
 track(k,-30,journeyLength+20);catenary(k,-28,journeyLength+14)
 scene.add(k.mesh('journey-world'))
 // Windmill: a tapered tower with a cap, and blades on their own hub.
 const mk=kit()
 mk.cyl(0xfff1dc,0,3.2,0,1.6,6.4,12,.62);mk.cyl(0xc8563f,0,6.8,0,1.15,.9,12,.1);mk.box(0x7a5238,0,.9,1.45,.8,1.6,.08)
 mill.add(mk.mesh('journey-windmill'))
 const hub=new T.Group();hub.position.set(0,6.6,1.3);mill.add(hub)
 const bk=kit();for(let i=0;i<4;i++){const a=i*PI/2;bk.box(wood,cos(a)*2.4,sin(a)*2.4,0,.14,4.6,.08,0,0,a+PI/2);bk.box(0xfff8ea,cos(a)*2.7+cos(a+PI/2)*.38,sin(a)*2.7+sin(a+PI/2)*.38,.04,.7,3.6,.03,0,0,a+PI/2)}
 bk.ball(ink,0,0,0,.3);hub.add(bk.mesh('journey-blades'))
 // Gulls glide in loose circles over the sea.
 const gulls=Array.from({length:6},(_,i)=>{const g=kit();for(const s of [-1,1])g.box(0xfaf7ef,s*.35,0,0,.7,.04,.18,0,0,s*.35);g.ball(0xfaf7ef,0,0,0,.12,.1,.22,6);const m=g.mesh('journey-gull');scene.add(m);return m})
 const train=cityTrain(3);train.position.y=railTop;scene.add(train)
 // An open observation car behind the tail cab: the traveller stands at its
 // railing so the whole trip shows them riding, waving at the scenery.
 const deck=new T.Group();deck.name='journey-deck'
 deck.position.x=-2*(carLength+carGap)-carLength/2-1.15-.55-1.7;train.add(deck)
 const dk=kit()
 dk.box(0x2f6f9f,0,.72,0,3.4,.18,2.3);dk.box(wood,0,.83,0,3.3,.05,2.2)
 for(let x=-1.2;x<=1.25;x+=.6)dk.box(0x8d6a4a,x,.86,0,.04,.012,2.2)
 for(const s of [-1,1]){
  dk.box(0x26323c,s*1,.36,0,1.6,.22,1.3);for(const q of [-.55,.55])dk.cyl(0x26323c,s*1+q,.3,.68,.26,.1,12,1,0,0,PI/2)
  for(let x=-1.6;x<=1.61;x+=.4)dk.cyl(trim,x,1.25,s*1.08,.03,.8,6)
  dk.box(0xffd36a,0,1.66,s*1.08,3.3,.07,.07)
 }
 for(let z=-1.08;z<=1.09;z+=.36)dk.cyl(trim,-1.65,1.25,z,.03,.8,6)
 dk.box(0xffd36a,-1.65,1.66,0,.07,.07,2.2)
 dk.box(0x3a4651,1.95,.65,0,.6,.12,.2)
 const deckBody=dk.mesh('journey-deck-car');deck.add(deckBody)
 let rider:T.Object3D|undefined
 const camera=new T.PerspectiveCamera(46,1,.1,420)
 const look=new T.Vector3()
 function at(u:number){
  // Gentle acceleration from the platform, cruise, then braking into the stop.
  const a=.2,v=1/(1-a)
  const e=u<a?v*u*u/(2*a):u>1-a?1-v*(1-u)**2/(2*a):v*(a/2+u-a)
  return country+(cityStop-country)*e
 }
 return {scene,camera,train,deck,
  // Put the traveller on the observation car (or take them off with undefined).
  ride(who?:T.Object3D){
   if(who===rider)return
   if(rider&&rider.parent===deck)deck.remove(rider)
   rider=who
   if(who){deck.add(who);who.position.set(-.2,.86,.15);who.scale.setScalar(.8)}
  },
  // u: 0..1 through the trip. Returns the caption for this shot.
  frame(u:number,inbound:boolean,t:number,aspect:number){
   u=min(1,max(0,u))
   const x=inbound?country+cityStop-at(u):at(u)
   train.position.x=x;train.rotation.y=inbound?PI:0
   if(rider)rider.rotation.y=inbound?PI:0
   hub.rotation.z=t*1.2
   seaTime.value=t
   gulls.forEach((g,i)=>{const a=t*.4+i*1.05;g.position.set(134+cos(a)*(10+i*2),5+i*.6+sin(t*1.3+i)*.4,sin(a)*(8+i));g.rotation.y=-a;g.rotation.z=sin(t*3+i)*.25})
   // Four shots chosen by where the train is: platform, fields, sea viaduct, station.
   const stage=x<country+30?0:x<coastA?1:x<coastB?2:3
   let caption=''
   if(stage===0){
    camera.position.set(country-9,1.7,4.6);look.set(x+3,1.4,0)
    caption=inbound?'꾸익역 도착':'꾸익역 출발'
   }else if(stage===3){
    camera.position.set(cityStop+11,2,4.4);look.set(x-2,1.4,0)
    caption=inbound?'미래도시 중앙역 출발':'미래도시 도착'
   }else if(stage===1){
    // Ride along beside the observation car: the traveller in front, the
    // train pulling ahead of them and the fields and hills beyond.
    const d=inbound?-1:1,car=x+d*deck.position.x
    camera.position.set(car-d*2.5,2.6,6.2);look.set(car+d*5,1.6,-1)
    caption='꾸익섬 들판'
   }else{
    const d=inbound?-1:1
    camera.position.set(x+d*16,8.5,24);look.set(x,0,0)
    caption='바다 위 철길'
   }
   camera.lookAt(look)
   camera.aspect=aspect;camera.updateProjectionMatrix()
   return caption
  }
 }
}
