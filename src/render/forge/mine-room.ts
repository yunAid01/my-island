import * as T from 'three'
import {interior} from '../../world/shops/shop-interiors.ts'
import {ores,ruby,veinCount} from '../../world/forge/mine.ts'
import {group} from '../pets/toys.ts'
import {joiner} from '../parts/house-kit.ts'
import {type ShopScene} from '../shops/shop-goods.ts'
import {gem,oreCart} from '../town-fronts/town-fronts.ts'
import {ball,block,carveOut,melt,sculpt,type Field} from '../parts/soft-form.ts'
import {mix} from '../people/animal-crew.ts'
import {orePiece} from './mine-gear.ts'
import {mineCavern} from './mine-cavern.ts'
import {mineralPiece,clearCrystalCluster} from './mineral-form.ts'

export {mineShopRoom} from './mine-shop-room.ts'
const rockSkin=new T.MeshStandardMaterial({name:'cave-rock',vertexColors:true,roughness:.95})
// Three boulders, each with a hollow face where the ore sits.
function boulder(n:number){
 const lump:Field=[
  melt(.22,block(0,.42,-.05,.55,.42,.4,.24,.05),ball(-.26,.8,-.12,.34,.34,.3),ball(.3,.6,.05,.33,.4,.32)),
  melt(.22,block(0,.36,0,.58,.36,.42,.22,-.08),ball(.2,.78,-.1,.38,.32,.3),ball(-.36,.42,.1,.28,.36,.3)),
  melt(.22,block(0,.5,-.08,.48,.5,.38,.24),ball(.34,.34,.06,.3,.34,.32),ball(-.32,.3,.08,.3,.3,.32),ball(0,1.0,-.12,.28,.26,.24))][n]!
 const rough:Field=(a,b,c)=>lump(a,b,c)+.045*Math.sin(a*9+n)*Math.sin(b*8+1)*Math.sin(c*7)+.017*Math.sin(15*b+4*a)*Math.sin(c*12+n)
 const cut=carveOut(rough,ball(0,.68,.52,.4,.38,.24),.08)
 return sculpt([{form:cut,paint:(a,b)=>mix(mix(0x484451,0x9b9294,.44+.48*Math.sin(b*12+a*4+n+.4*Math.sin(a*8))),0x7a665a,Math.max(0,.3-b)*2),cell:.055}])
}
export type MineScene=ShopScene&{ready(i:number,on:boolean):void,hit(i:number):void,burst(i:number,found:readonly number[]):void,lampAt(at:T.Vector3|undefined,yaw?:number):void}
export function mineRoom():MineScene{
 const {x,z,stands}=interior('mine'),scene=new T.Scene();scene.background=new T.Color(0x100f17);scene.fog=new T.Fog(0x100f17,17,42)
 const root=group(scene),k=joiner(177);root.add(...mineCavern(x,z,stands))
 const veins=stands.filter(s=>s.id.startsWith('vein')).slice(0,veinCount),rocks=[0,1,2].map(boulder)
 const sets=veins.map((s,i)=>{
  const base=group(root,s.x,0,s.z),rock=new T.Mesh(rocks[i%3]!,rockSkin),side=Math.abs(s.x)>7?-Math.sign(s.x)*.75:0
  rock.castShadow=rock.receiveShadow=true;rock.scale.set(1.12,1.18,1.02);base.rotation.y=side;base.add(rock)
  // Crystals grow out of the hollow; they are gone while the vein rests.
  const c=joiner(400+i),mixed=[[1,2,4],[1,1,2],[4,3,1],[2,3,1],[4,4,2],[1,2,3],[2,3,5],[0,1,3],[2,4,5],[0,3,4],[1,2,3],[0,1,4]][i]!
  for(let j=0;j<7;j++){
   const a=j*2.4,r=.11*Math.sqrt(j),kind=mixed[j%3]!,px=Math.cos(a)*r,py=.64+Math.sin(a)*r
   // Mineral growth is rooted in the exposed hollow; facets vary by kind.
   c.within(px,py,.385,{rx:.35*Math.sin(a),ry:a*.6,rz:a*.2},()=>mineralPiece(c,kind,0,0,0,.92-.042*j))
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
 clearCrystalCluster(k,-.4,0,-6.0,1.35)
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
 root.add(k.bake('mine-fittings'))
 const wagon=oreCart(191);wagon.position.set(cart.x,.08,cart.z);root.add(wagon)
 const flame=new T.MeshBasicMaterial({color:0xffd27a}),bulb=new T.CylinderGeometry(.085,.085,.2,12)
 const sky=new T.HemisphereLight(0xadb5d4,0x443830,.84),key=new T.DirectionalLight(0xa3aac7,.69)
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
