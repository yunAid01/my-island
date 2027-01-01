import {islandWeather} from '../../island-time.ts'
import * as T from 'three'
import {nightfall} from '../../world/sky/sunlight.ts'
import {joiner} from '../parts/house-kit.ts'

// The shell of every walk-in shop: floor, panelled walls, windows and light.
// The front is left open towards the camera, like a doll's house.
export type RoomLook={
 floor:'board'|'tile'|'slab',floorColors:readonly number[],wall:number,stripe?:number,
 panel:number,trim:number,rug?:readonly [number,number,number],back:number,windows?:readonly number[],
 /** Height of the walls, for a hall larger than a shop. */
 high?:number
}
const shopHigh=3.3
export type Kit=ReturnType<typeof joiner>
export function wallSign(parent:T.Object3D,text:string,w:number,h:number,x:number,y:number,z:number,colors=['#fff5dc','#427b74','#30545a'],most=54){
 if(typeof document==='undefined'){const blank=new T.Mesh(new T.PlaneGeometry(w,h));blank.position.set(x,y,z);parent.add(blank);return blank}
 const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w)
 const ctx=c.getContext('2d')!,lines=text.split('\n'),size=Math.min(c.height*.5/lines.length**.6,most)
 ctx.fillStyle=colors[0]!;ctx.fillRect(0,0,512,c.height);ctx.strokeStyle=colors[1]!;ctx.lineWidth=10;ctx.strokeRect(6,6,500,c.height-12)
 ctx.fillStyle=colors[2]!;ctx.font='bold '+size+'px Jua,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
 lines.forEach((line,i)=>ctx.fillText(line,256,c.height*((i+.5)/lines.length*.8+.1)+3,470))
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));m.position.set(x,y,z);parent.add(m)
 return m
}
// Name and price cards, all drawn on one sheet and shown as one mesh.
export function priceCards(parent:T.Object3D,list:readonly {text:string,cost:string,x:number,y:number,z:number,ry?:number}[]){
 if(!list.length)return
 const c=document.createElement('canvas'),rows=Math.ceil(list.length/2);c.width=512;c.height=rows*96
 const ctx=c.getContext('2d')!,points:number[]=[],uv:number[]=[],index:number[]=[]
 ctx.textAlign='center';ctx.textBaseline='middle'
 list.forEach((card,i)=>{
  const u=i%2*256,v=Math.floor(i/2)*96
  ctx.fillStyle='#a5713f';ctx.fillRect(u,v,256,96);ctx.fillStyle='#fff8e2';ctx.fillRect(u+6,v+6,244,84)
  ctx.fillStyle='#5f4636';ctx.font='bold 31px Jua,sans-serif';ctx.fillText(card.text,u+128,v+32,232)
  ctx.fillStyle='#1f7d69';ctx.font='bold 29px Jua,sans-serif';ctx.fillText(card.cost,u+128,v+67,232)
  const at=new T.Matrix4().makeRotationY(card.ry??0).setPosition(card.x,card.y,card.z),p=new T.Vector3()
  for(const [a,b] of [[-1,0],[1,0],[1,1],[-1,1]] as const){
   p.set(a*.42,b*.3,-b*.13).applyMatrix4(at);points.push(p.x,p.y,p.z)
   uv.push((u+(a+1)*128)/512,1-(v+(1-b)*96)/c.height)
  }
  const k=i*4;index.push(k,k+1,k+2,k,k+2,k+3)
 })
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map,side:T.DoubleSide}));m.name='price-cards';parent.add(m)
}

function floor(k:Kit,look:RoomLook,x:number,z:number){
 const pick=()=>look.floorColors[Math.floor(k.roll()*look.floorColors.length)]!
 k.box(look.trim,0,-.17,.04,x*2+.3,.26,z*2+.34)
 if(look.floor==='board'){
  const n=Math.round(x*2/.62),w=x*2/n
  for(let i=0;i<n;i++)for(let at=-z-k.roll()*1.6;at<z;){
   const size=1.9+k.roll()*1.4,from=Math.max(-z,at),to=Math.min(z,at+size)
   if(to-from>.05)k.box(pick(),-x+(i+.5)*w,-.02,(from+to)/2,w-.018,.05,to-from-.018,undefined,.035)
   at+=size
  }
 }else{
  const step=look.floor==='tile'?.78:1.55,nx=Math.round(x*2/step),nz=Math.round(z*2/step),w=x*2/nx,d=z*2/nz
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
   k.box(look.floor==='tile'?look.floorColors[(i+j)%look.floorColors.length]!:pick(),-x+(i+.5)*w,-.02,-z+(j+.5)*d,w-.02,.05,d-.02,undefined,.025)
 }
}
// One wall, built facing +z along its own x axis.
function wall(k:Kit,look:RoomLook,half:number){
 const high=look.high??shopHigh,tall=high-1.08
 k.box(look.wall,0,high/2,-.09,half*2,high,.16,undefined,0)
 if(look.stripe!==undefined){
  const n=Math.round(half*2/.46)
  for(let i=0;i<n;i+=2)k.box(look.stripe,-half+(i+.5)*half*2/n,.91+tall/2,-.008,half*2/n,tall,.012,undefined,.01)
 }
 const n=Math.round(half*2/.36),w=half*2/n
 for(let i=0;i<n;i++)k.box(look.panel,-half+(i+.5)*w,.46,.012,w-.02,.86,.05,undefined,.03)
 k.box(look.trim,0,.07,.045,half*2,.15,.09);k.box(look.trim,0,.92,.04,half*2,.075,.12);k.box(look.trim,0,high-.09,.045,half*2,.18,.15)
}
export function shopRoom(seed:number,look:RoomLook,x:number,z:number){
 const scene=new T.Scene();scene.background=new T.Color(look.back)
 const k=joiner(seed),high=look.high??shopHigh,glass=new T.MeshBasicMaterial({color:0xbfe6ef})
 floor(k,look,x,z)
 k.within(0,0,-z,{},()=>wall(k,look,x))
 for(const s of [-1,1])k.within(s*x,0,0,{ry:-s*Math.PI/2},()=>wall(k,look,z))
 for(const s of [-1,1]){
  k.box(look.trim,s*(x-.02),high/2,-z+.03,.16,high,.16)
  k.box(look.trim,s*(x+.03),high/2,z,.24,high+.06,.2)
 }
 const pane=(px:number,py:number,pz:number,ry:number,w:number,h:number)=>{
  k.within(px,py,pz,{ry},()=>{
   for(const e of [-1,1]){k.box(look.trim,e*(w/2+.05),0,.05,.11,h+.2,.12);k.box(look.trim,0,e*(h/2+.05),.05,w+.2,.11,.12)}
   k.box(look.trim,0,0,.05,.05,h,.06);k.box(look.trim,0,h*.12,.05,w,.05,.06);k.box(look.trim,0,-h/2-.1,.13,w+.34,.07,.24)
  })
  const m=new T.Mesh(new T.PlaneGeometry(w,h),glass);m.position.set(px,py,pz);m.rotation.y=ry;m.translateZ(.025);scene.add(m)
 }
 for(const s of [-1,1])for(const at of [-z*.42,z*.36])pane(s*x,2.02,at,-s*Math.PI/2,1.35,1.15)
 for(const at of look.windows??[])pane(at,2.08,-z,0,1.4,1.1)
 if(look.rug){
  const oval=(c:number,r:number,y:number)=>{const g=new T.CylinderGeometry(1,1,.03,40);g.scale(r*1.5,1,r);k.put(g,c,0,y,.75,undefined,.01);g.dispose()}
  oval(look.rug[0],1.12,.018);oval(look.rug[1],.98,.024);oval(look.rug[0],.84,.03)
 }
 const shell=k.bake('shop-shell');shell.castShadow=false;scene.add(shell)

 const sun=new T.DirectionalLight(0xfff0dc,2.1),fill=new T.HemisphereLight(0xfff8ee,0xe6b98f,1.55),lamp=new T.PointLight(0xffc98a,9,11,1.7)
 sun.position.set(-4.5,12,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.025;sun.shadow.bias=-.0004;sun.shadow.radius=3
 Object.assign(sun.shadow.camera,{left:-x-2.5,right:x+2.5,top:z+3.5,bottom:-z-2.5,near:1,far:28});sun.shadow.camera.updateProjectionMatrix()
 lamp.position.set(0,high-.55,-z+1.7+(high-shopHigh)*1.5);scene.add(sun,fill,lamp)
 // Windows follow the clock outside; the lamps take over after dark.
 const day=new T.Color(0xbfe6ef),dark=new T.Color(0x34457e)
 function light(epochMs:number){
  const {night}=nightfall(epochMs,islandWeather())
  glass.color.copy(day).lerp(dark,night);sun.intensity=2.1-.65*night;fill.intensity=1.55-.35*night;lamp.intensity=9+17*night
 }
 return {scene,light}
}
