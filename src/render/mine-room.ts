import * as T from 'three'
import {interior} from '../world/shop-interiors.ts'
import {ores,picks,helmet,ruby,veinCount} from '../world/mine.ts'
import {group} from './toys.ts'
import {joiner} from './house-kit.ts'
import {shopRoom,priceCards,type RoomLook} from './shop-room.ts'
import {breathe,counter,shelfOn,sack,till,type ShopScene} from './shop-goods.ts'
import {animalFigure} from './animal-crew.ts'
import {gem,oreCart} from './town-fronts.ts'
import {lampHelmet,orePiece,pickaxe} from './mine-gear.ts'
import {cave,boulder,rockSkin} from './mine-room/cave.ts'

const wood=0x7b4a33,oak=0xa9703f,steel=0x59616b
const look:RoomLook={floor:'board',floorColors:[0xb98a5c,0xc49668,0xad7f52],wall:0xe9d6b4,panel:0x9a6a43,trim:0x5e3d2b,back:0x3d3a42,windows:[-3.7,3.7]}
export function mineShopRoom():ShopScene{
 const {x,z,stands}=interior('mineshop'),{scene,light}=shopRoom(223,look,x,z),root=group(scene),k=joiner(163)
 const front=-1.6,top=counter(k,0,front,1.25,oak,0xdcb27c)
 till(k,.78,top,front-.42,0x5b8d9c)
 // Scales for the ore, with a lump of coal waiting on the pan.
 k.box(steel,-.62,top+.05,front-.42,.5,.09,.34);k.pole(steel,-.62,top+.17,front-.46,.04,.2);k.pole(0xd6dde0,-.62,top+.28,front-.46,.23,.03);orePiece(k,1,-.62,top+.29,front-.46,.8)
 // Shelf of sorted ore jars behind the keeper, crossed picks over it.
 for(const [j,y] of [1.35,2.0].entries()){shelfOn(k,0,y,-z,3.1,oak);for(let i=0;i<6;i++)orePiece(k,(i+j*3)%5,-1.25+i*.5,y+.04,-z+.19,1.15)}
 for(const s of [-1,1])k.box(wood,s*1.62,1.7,-z+.1,.1,1.2,.14)
 k.tube(0xd9c08a,.03,[[-2.5,2.75,-z+.12],[-2.75,2.35,-z+.16],[-2.55,1.95,-z+.17],[-2.3,2.3,-z+.16],[-2.5,2.7,-z+.14]],6)
 sack(k,0xcaa878,-2.55,0,-3.35,1.2);sack(k,0xb8935f,2.6,0,-3.35,1.1);for(let i=0;i<5;i++)orePiece(k,i===3?3:1,2.6+.14*Math.cos(i*2.4),.44,-3.35+.14*Math.sin(i*2.4),.7)
 // Each pickaxe lies in a cradle on its own stump-legged stand.
 for(const s of stands.filter(s=>s.id.startsWith('pick')||s.id==='lamp')){
  const n=Number(s.id.slice(4)),pay=[0x8a8791,0x67717d,0x4a86b5,0x4a3f73][n-1]??0xd8932b
  k.box(wood,s.x,.38,s.z,.84,.74,.68);k.box(pay,s.x,.4,s.z+.345,.66,.5,.02);k.box(0xdcb27c,s.x,.79,s.z,1,.09,.84);k.box(0xf0e2c0,s.x,.845,s.z,.84,.02,.66)
  if(s.id!=='lamp')for(const e of [-1,1]){k.box(wood,s.x+e*.27,1.0,s.z-.08,.06,.32,.1);k.box(wood,s.x+e*.27,1.17,s.z-.0,.06,.06,.22)}
  else{k.pole(wood,s.x,.93,s.z,.13,.16);k.pole(wood,s.x,.87,s.z,.24,.04)}
 }
 // The ore bin: a slatted crate heaped with today's finds.
 const o=stands.find(s=>s.id==='ore')!
 k.crate(0xb57f4b,o.x,0,o.z,1.0);for(let i=0;i<16;i++){const a=i*2.4,r=.1*Math.sqrt(i);orePiece(k,[0,1,2,0,1,3][i%6]!,o.x+Math.cos(a)*r,.96+.07*(1-i/16),o.z+Math.sin(a)*r,1.15)}
 for(const s of [-1,1]){k.pole(0x4a3b36,s*1.95,2.85,-z+1.0,.016,.8);k.cone(0x4a3b36,s*1.95,2.42,-z+1.0,.17,.15);k.pole(0xffd98a,s*1.95,2.26,-z+1.0,.09,.18);k.pole(0x4a3b36,s*1.95,2.15,-z+1.0,.11,.04)}
 root.add(k.bake('mine-shop-fittings'))
 for(const s of stands.filter(s=>s.id.startsWith('pick'))){const p=pickaxe(Number(s.id.slice(4)));p.rotation.set(-.35,0,Math.PI/2-.06);p.position.set(s.x+.22,1.24,s.z+.02);p.scale.setScalar(.92);root.add(p)}
 {const s=stands.find(s=>s.id==='lamp')!,h=lampHelmet();h.position.set(s.x,.9,s.z);h.scale.setScalar(.4);h.rotation.y=-.45;root.add(h)}
 for(const s of [-1,1]){const p=pickaxe(2);p.position.set(s*.32,2.62,-z+.2);p.rotation.z=-s*-.85;p.scale.setScalar(.7);root.add(p)}
 priceCards(root,stands.filter(s=>s.id!=='keeper'&&s.id!=='ore').map(s=>{const p=s.id==='lamp'?helmet:picks[Number(s.id.slice(4))]!;return {text:p.name,cost:p.miles.toLocaleString('ko')+'마일'+('needs' in p&&p.needs.some(Boolean)?'+광물':''),x:s.x,y:.05,z:s.z+s.d+.12}}))
 const keeper=animalFigure(root,'badger');keeper.model.position.set(0,.24,-2.75)
 return {scene,light,tick(t){breathe(keeper,t)}}
}
export type MineScene=ShopScene&{ready(i:number,on:boolean):void,hit(i:number):void,burst(i:number,found:readonly number[]):void,lampAt(at:T.Vector3|undefined,yaw?:number):void}
export function mineRoom():MineScene{
 const {x,z,stands}=interior('mine'),scene=new T.Scene();scene.background=new T.Color(0x17141f);scene.fog=new T.Fog(0x17141f,17,31)
 const root=group(scene),k=joiner(177);root.add(...cave(x,z))
 const veins=stands.filter(s=>s.id.startsWith('vein')).slice(0,veinCount),rocks=[0,1,2].map(boulder)
 const sets=veins.map((s,i)=>{
  const base=group(root,s.x,0,s.z),rock=new T.Mesh(rocks[i%3]!,rockSkin),side=Math.abs(s.x)>7?-Math.sign(s.x)*.75:0
  rock.castShadow=rock.receiveShadow=true;rock.scale.set(1.12,1.18,1.02);base.rotation.y=side;base.add(rock)
  // Crystals grow out of the hollow; they are gone while the vein rests.
  const c=joiner(400+i),mixed=[[1,2,4],[1,1,2],[4,3,1],[2,3,1],[4,4,2],[1,2,3]][i%6]!
  for(let j=0;j<9;j++){
   const a=j*2.4,r=.115*Math.sqrt(j),kind=mixed[j%3]!,px=Math.cos(a)*r,py=.7+Math.sin(a)*r
   if(kind===4)gem(c,j%2?0xb98be6:0xa877dc,px,py,.34,.27-.014*j,{rx:.95+.2*Math.sin(a)},-Math.cos(a)*.6)
   else c.box([0,0x34323c,0xc98b5a,0xf2c14a][kind]!,px,py,.39,.22-.009*j,.19,.17,{rx:a,ry:a*1.4,rz:a*.7},.16)
  }
  const ore=c.bake('vein-ore');base.add(ore)
  return {base,ore,shake:0}
 })
 // Timber frames, rails, lanterns, tools left by the last shift.
 for(const s of stands.filter(s=>s.id==='prop')){
  k.pole(0x8b6a50,s.x,1.65,s.z,.15,3.3,{rz:.02});k.box(0x775843,s.x,3.2,s.z,2.1,.24,.28);for(const e of [-1,1])k.box(0x775843,s.x+e*.42,2.8,s.z,.13,.95,.14,{rz:e*.72});k.stones(0x7d7488,s.x,0,s.z,.5,.24,.5,1,.26,0x4d4852)
  k.pole(0x3f3230,s.x+.3,2.92,s.z+.22,.014,.4);k.cone(0x3f3230,s.x+.3,2.7,s.z+.22,.16,.14);k.pole(0x3f3230,s.x+.3,2.42,s.z+.22,.11,.04)
 }
 const cart=stands.find(s=>s.id==='cart')!
 for(let i=0;i<15;i++)k.box(0x6d4a34,cart.x-.1*Math.max(0,i-9)**1.2,.02,cart.z-2.4+i*.55,1.15,.07,.17,{ry:.03*Math.sin(i*2)+.045*Math.max(0,i-9)},.12)
 for(const s of [-1,1])k.tube(0x8a929b,.035,[[cart.x+s*.36,.08,cart.z-2.7],[cart.x+s*.36,.08,cart.z],[cart.x+s*.36,.08,cart.z+2.6],[cart.x+s*.36-.35,.08,cart.z+4.3],[cart.x+s*.36-.95,.08,cart.z+5.8]],6)
 k.pole(0x3f3230,-8.4,.79,1.75,.13,.04);k.cone(0x3f3230,-8.4,1.09,1.75,.17,.14);k.barrel(0xa9744a,0x5a666a,-8.4,1.75,.75);k.crate(0xb57f4b,8.35,0,1.55,.62,.2);k.crate(0xc08a55,8.4,.62,1.5,.46,-.15)
 // Crystal gardens at the foot of the walls, glowing toadstools and loose stone.
 for(const [px,pz,c,d,size] of [[-6.6,-5.75,0x77c9d8,0xa6e4ee,1],[3.1,-5.85,0xa877dc,0xc9a6f2,1.05],[-9.0,-1.95,0xe0708a,0xf3a0b2,.85],[9.0,1.75,0x77c9d8,0xa6e4ee,.95],[-.4,-6.0,0x9adf9f,0xc3f0bf,.7],[6.7,-5.7,0xe0708a,0xf3a0b2,.65],[-9.0,4.6,0xa877dc,0xc9a6f2,.9]] as const)
  for(let j=0;j<6;j++){const a=j*2.4+px,q=.17*Math.sqrt(j)*size;gem(k,j%2?d:c,px+Math.cos(a)*q*1.5,.24*size*(1-j*.09),pz+Math.sin(a)*q*.7,(.62-.07*j)*size,{rx:.22*Math.sin(a)},-Math.cos(a)*.42*Math.min(1,j))}
 for(const [px,pz,size] of [[-5.5,-3.9,1],[5.9,-3.6,.9],[-8.8,.85,.8],[8.9,-2.1,1],[-7.1,4.7,1],[7.3,4.9,.9],[1.0,-4.3,.7]] as const)for(let j=0;j<4;j++){
  const a=j*1.9+px,q=j?.2*size:0,h=(j?.16:.3)*size,mx=px+Math.cos(a)*q,mz=pz+Math.sin(a)*q
  k.pole(0xf4e6d2,mx,h/2,mz,.035*size,h);const cap=new T.LatheGeometry([[0,-.01],[.13,-.03],[.15,.0],[.11,.08],[.04,.12],[0,.125]].map(([r,y])=>new T.Vector2(r!*size*(j?.7:1),y!*size*(j?.8:1.1))),14);k.put(cap,j%2?0x8fe6d8:0x6fd0d8,mx,h,mz,undefined,.03,p=>p.y<0?1.25:1);cap.dispose()
 }
 for(let i=0;i<46;i++){const a=i*2.39996,q=1.5+7.4*Math.sqrt(((i*37)%46)/46),px=Math.cos(a)*q,pz=Math.sin(a)*q*.66,w=.07+.12*k.roll();if(Math.abs(px-cart.x)<.8||Math.hypot(px,pz-z+1)<1.3)continue;k.box(i%3?0x8b8196:0x9c8a7a,px,.02,pz,w*1.3,w*.7,w,{ry:a},.12)}
 // A shovel, a rope and a lunch tin where someone took a break.
 k.box(0x5b8d9c,-6.15,.12,3.1,.4,.22,.26,{ry:.4});k.tube(0xe8d6b0,.014,[[-6.27,.23,3.15],[-6.17,.36,3.12],[-6.04,.23,3.05]],5)
 for(let i=0;i<3;i++){const g=new T.TorusGeometry(.2-.02*i,.035,6,20);k.put(g,0xd9c08a,-3.75,.04+i*.055,-.9,{rx:Math.PI/2});g.dispose()}
 k.box(0x8a6a4a,0,.0,z-.62,1.75,.05,.86);k.box(0xd8b983,0,.012,z-.62,1.55,.05,.68)
 root.add(k.bake('mine-fittings'))
 const wagon=oreCart(191);wagon.position.set(cart.x,.08,cart.z);root.add(wagon)
 const flame=new T.MeshBasicMaterial({color:0xffd27a}),bulb=new T.CylinderGeometry(.085,.085,.2,12)
 const sky=new T.HemisphereLight(0xc9c4ea,0x7d6152,1.75),key=new T.DirectionalLight(0xffeacb,1.7)
 key.position.set(-3.5,12,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.03;key.shadow.bias=-.0004;key.shadow.radius=3
 Object.assign(key.shadow.camera,{left:-x-2,right:x+2,top:z+3,bottom:-z-3,near:1,far:28});key.shadow.camera.updateProjectionMatrix();scene.add(sky,key)
 const lamps=[...stands.filter(s=>s.id==='prop').map(s=>({x:s.x,y:2.54,z:s.z})),{x:-8.7,y:.92,z:1.53}].map(s=>{
  const b=new T.Mesh(bulb,flame);b.position.set(s.x+.3,s.y,s.z+.22);root.add(b)
  const l=new T.PointLight(0xffc88c,13,9.5,1.5);l.position.set(s.x+(s.y>1?.55:1.1),s.y>1?2.5:1.9,s.z+1.25);scene.add(l);return l
 })
 const head=new T.PointLight(0xfff0c4,0,7,1.6);scene.add(head)
 // Loose pieces that jump out of a broken vein, one mesh for each kind.
 const pool=ores.map((_,i)=>{const j=joiner(500+i);orePiece(j,i,0,-.1,0,i===ruby?1.5:1.1);return Array.from({length:3},(_,n)=>{const m=n?new T.Mesh():j.bake('found-'+i);m.visible=false;return m})})
 for(const row of pool){for(const m of row.slice(1)){m.geometry=row[0]!.geometry;m.material=row[0]!.material}for(const m of row){m.castShadow=true;root.add(m)}}
 let clock=0;const flights:{m:T.Object3D,from:T.Vector3,to:T.Vector3,born:number}[]=[]
 return {scene,light(){},
  ready(i,on){sets[i]!.ore.visible=on},hit(i){sets[i]!.shake=clock+.22},
  burst(i,found){
   const s=veins[i]!,used=new Map<number,number>(),turn=sets[i]!.base.rotation.y
   found.forEach((kind,n)=>{
    const m=pool[kind]![used.get(kind)??0];used.set(kind,(used.get(kind)??0)+1);if(!m)return
    const a=turn+(n-(found.length-1)/2)*.75,from=new T.Vector3(s.x,.75,s.z).add(new T.Vector3(Math.sin(turn)*.4,0,Math.cos(turn)*.4))
    m.visible=true;m.scale.setScalar(1);flights.push({m,from,to:from.clone().add(new T.Vector3(Math.sin(a)*.75,-.55,Math.cos(a)*.6)),born:clock})
   })
  },
  lampAt(at,yaw=0){head.intensity=at?11:0;if(at)head.position.set(at.x+Math.sin(yaw)*.9,2.1,at.z+Math.cos(yaw)*.9)},
  tick(t){
   clock=t
   for(const s of sets)s.base.position.y=s.shake>t?.018*Math.sin(t*90)*(s.shake-t)/.22:0
   lamps.forEach((l,i)=>{l.intensity=13+.9*Math.sin(t*7+i*2)+.6*Math.sin(t*13.3+i)})
   for(let i=flights.length-1;i>=0;i--){
    const f=flights[i]!,u=(t-f.born)/.55
    // Up, down, one small bounce, then a rest before it is picked up.
    const fall=Math.min(1,u),hop=u>1&&u<1.5?.16*Math.sin((u-1)*2*Math.PI):0
    f.m.position.lerpVectors(f.from,f.to,fall);f.m.position.y=f.from.y+(f.to.y-f.from.y)*fall*fall+1.05*fall*(1-fall)+hop
    f.m.rotation.set(fall*5,fall*4+Math.max(0,u-1)*1.2,0)
    if(u>3)f.m.scale.setScalar(Math.max(.01,1-(u-3)*2.5))
    if(u>3.4){f.m.visible=false;flights.splice(i,1)}
   }
  }}
}
