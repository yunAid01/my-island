import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type {Block} from '../../world/city/city-district.ts'
import {kit,cutaway} from './city-kit.ts'
import {finish} from './city-finish.ts'
import {lightsUp} from '../sky/nightfall.ts'

// Street frontage for the low-rise rows: the backs of the shop and cafe
// rows face 미래대로 and 중앙로, so they get a second ground-floor shop
// each, the way a Korean high street lets out every face. Each shop has
// a recessed glass front with its interior, a roller-shutter box, a lit
// fascia board and a projecting sign at the corner; upper floors carry
// window lettering, and the walls between buildings carry air-conditioner
// condensers with their pipes. All signs share one canvas sheet and one
// draw call; the glass is one more.
const {PI}=Math
type Front={board:string,bg:string,ink:string,stripe?:string,vertical:string,vbg:string,vink:string,inside:'shelves'|'counter'|'racks'|'chairs',upper?:string}
// Ordered by block: four shops facing the avenue, four cafes facing the
// street, then the sunset cafe's back on the street.
const fronts:Front[]=[
 {board:'꾸익마트 24',bg:'#ffffff',ink:'#1f6f4a',stripe:'#2b7bd6',vertical:'24',vbg:'#2b7bd6',vink:'#ffffff',inside:'shelves',upper:'피아노 교실'},
 {board:'미래약국',bg:'#f4fbf6',ink:'#13834e',vertical:'약',vbg:'#13834e',vink:'#ffffff',inside:'shelves',upper:'튼튼 치과'},
 {board:'바삭치킨',bg:'#ffd23f',ink:'#c62828',vertical:'치킨',vbg:'#c62828',vink:'#ffe36e',inside:'chairs',upper:'태권도'},
 {board:'해맑은 안경',bg:'#1f3a5f',ink:'#ffffff',vertical:'안경',vbg:'#ffffff',vink:'#1f3a5f',inside:'counter',upper:'영어 교실'},
 {board:'꼬마김밥',bg:'#ff8a3d',ink:'#ffffff',vertical:'김밥',vbg:'#ffffff',vink:'#e2582b',inside:'chairs'},
 {board:'방울 세탁소',bg:'#dff3ff',ink:'#1e6fa8',vertical:'세탁',vbg:'#1e6fa8',vink:'#ffffff',inside:'racks'},
 {board:'꽃담 플라워',bg:'#ffe3ec',ink:'#c2185b',vertical:'꽃',vbg:'#c2185b',vink:'#ffffff',inside:'counter'},
 {board:'머리방 미용실',bg:'#3e2a5c',ink:'#ffe8a3',vertical:'미용',vbg:'#ffe8a3',vink:'#3e2a5c',inside:'chairs'},
 {board:'햇살 부동산',bg:'#ffffff',ink:'#2a4d9b',vertical:'부동산',vbg:'#2a4d9b',vink:'#ffffff',inside:'counter'}
]
// Sheet layout: fascia boards on top, window lettering, then vertical signs.
const W=1024,H=1024,boardH=80,winH=64,winTop=fronts.length*boardH,vertTop=winTop+2*winH,vertW=64
type Rect=[x:number,y:number,w:number,h:number]
const region={board:(i:number):Rect=>[0,i*boardH,W,boardH],window:(i:number):Rect=>[(i%2)*W/2,winTop+(i>>1)*winH,W/2,winH],vertical:(i:number):Rect=>[i*vertW,vertTop,vertW,H-vertTop]}
function sheet(){
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')!
 g.textAlign='center';g.textBaseline='middle'
 fronts.forEach((f,i)=>{
  const [x,y,w,h]=region.board(i)
  g.fillStyle=f.bg;g.fillRect(x,y,w,h)
  if(f.stripe){g.fillStyle=f.stripe;g.fillRect(x,y+h-14,w,8);g.fillStyle=f.ink;g.fillRect(x,y+h-6,w,6)}
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,y,w,4);g.fillRect(x,y+h-3,w,3)
  g.fillStyle=f.ink;g.font='bold 54px Jua,sans-serif';g.fillText(f.board,x+w/2,y+h/2+2,w-80)
  const [vx,vy,vw,vh]=region.vertical(i)
  g.fillStyle=f.vbg;g.fillRect(vx,vy,vw,vh)
  g.strokeStyle=f.vink;g.globalAlpha=.4;g.lineWidth=3;g.strokeRect(vx+4,vy+4,vw-8,vh-8);g.globalAlpha=1
  g.fillStyle=f.vink;g.font='bold 40px Jua,sans-serif'
  const chars=[...f.vertical],step=Math.min(48,(vh-24)/chars.length)
  chars.forEach((ch,k)=>g.fillText(ch,vx+vw/2,vy+vh/2+(k-(chars.length-1)/2)*step,vw-10))
 })
 fronts.filter(f=>f.upper).forEach((f,i)=>{
  const [x,y,w,h]=region.window(i)
  g.fillStyle='rgba(255,255,255,.0)';g.clearRect(x,y,w,h)
  g.fillStyle=['#ffffff','#fff3a8','#ffd0d0','#d8f0ff'][i%4]!;g.font='bold 44px Jua,sans-serif';g.fillText(f.upper!,x+w/2,y+h/2+2,w-40)
 })
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
// A plane carrying one region of the sheet, placed in the world.
function card(list:T.BufferGeometry[],[rx,ry,rw,rh]:Rect,w:number,h:number,x:number,y:number,z:number,yaw:number){
 const g=new T.PlaneGeometry(w,h),uv=g.getAttribute('uv')
 for(let i=0;i<uv.count;i++)uv.setXY(i,(rx+uv.getX(i)*rw)/W,1-(ry+(1-uv.getY(i))*rh)/H)
 g.rotateY(yaw);g.translate(x,y,z);list.push(g)
}

export function cityFrontage(root:T.Object3D,blocks:readonly Block[]){
 const k=kit(),glass=kit(),cards:T.BufferGeometry[]=[]
 const rows=blocks.filter(b=>b.kind==='shop'||b.kind==='cafe')
 let upper=0
 rows.forEach((b,i)=>{
  const f=fronts[i];if(!f)return
  const out=-(b.face??1),z=b.z+out*b.d/2,yaw=out>0?0:PI,w=b.w-.8,x=b.x
  const at=(u:number,depth:number)=>[x+u*(out>0?1:-1),z+out*depth] as const
  // Pilasters and fascia frame, recessed glass front, kick plate.
  for(const s of [-1,1])k.box(0x4a5660,x+s*(w/2+.12),1.6,z+out*.08,.32,3.2,.18)
  k.box(0x39444d,x,2.95,z+out*.1,w+.5,.62,.2)
  k.box(0x8b969e,x,2.52,z-out*.02,w,.24,.2)
  k.box(0x58646d,x,.18,z-out*.06,w,.36,.1)
  // Interior in the 1 m recess under the upper floors: back wall, floor,
  // ceiling and what the shop sells.
  k.box(0xf4ede0,x,1.6,z-out*.98,b.w,3.2,.04)
  k.box(0xd8cfc2,x,.01,z-out*.5,b.w,.02,1)
  k.box(0xf7f4ee,x,3.15,z-out*.5,b.w,.1,1)
  for(const s of [-1,1])k.box(0xe9e4da,x+s*(b.w/2-.02),1.6,z-out*.5,.04,3.2,1)
  const inside=(u:number,d:number,c:number,sx:number,sy:number,sz:number,y:number)=>{const [px,pz]=at(u,-d);k.box(c,px,y,pz,sx,sy,sz)}
  if(f.inside==='shelves')for(let s=-3;s<=3;s+=2){inside(s,.75,0xd9dde0,1.4,1.6,.4,.8);for(let q=0;q<3;q++)inside(s,.68,[0xf06a5a,0xffcc4d,0x58b368,0x4c8fd6][(q+s+8)%4]!,1.25,.22,.3,.3+q*.45)}
  if(f.inside==='counter'){inside(-1.5,.6,0xb98a62,2.6,1,.55,.5);inside(2,.8,0xdfe6ea,1.2,1.8,.3,.9);inside(-1.5,.6,0xf4f6f2,2.7,.05,.6,1.02)}
  if(f.inside==='chairs')for(let s=-3;s<=3;s+=2){inside(s,.6,0xc8a27a,.8,.05,.6,.74);inside(s,.6,0x6b4a3a,.08,.72,.08,.36)}
  if(f.inside==='racks'){inside(0,.7,0x8a98a4,w-1,.05,.05,1.75);for(let s=-3.4;s<=3.4;s+=.45)inside(s,.7,[0xffffff,0x9ec9e8,0xf2c6d2,0xd9e8c7][Math.round(s*3+12)%4]!,.36,1,.12,1.2)}
  // Door with push bar on the right third, mullions between panes.
  const [dx,dz]=at(w*.28,-.06);k.box(0x2f3a42,dx,1.25,dz,1.15,2.3,.06);k.box(0xc0c8ce,dx-.3,1.15,dz+out*.06,.05,.6,.05)
  for(const u of [-w/2+.04,-w/6,w/6-.6,w/2-.04]){const [px,pz]=at(u,-.06);k.box(0x2f3a42,px,1.4,pz,.07,2.1,.07)}
  glass.box(0xbfe2ee,x,1.4,z-out*.06,w,2.1,.02)
  // Fascia board, then the projecting sign out from the corner on brackets.
  card(cards,region.board(i),w+.3,.56,x,2.95,z+out*.205,yaw)
  const [vx,vz]=at(-(w/2+.12),.85)
  for(const yy of [4.25,5.55])k.box(0x39444d,vx,yy,z+out*.45,.05,.05,.9)
  k.box(0x39444d,vx,4.9,vz,.12,1.7,.66)
  card(cards,region.vertical(i),.6,1.62,vx+.065,4.9,vz,PI/2);card(cards,region.vertical(i),.6,1.62,vx-.065,4.9,vz,-PI/2)
  if(f.upper&&b.h>5.5){const [ux,uz]=at(-w*.18,.02);card(cards,region.window(upper++),3,.4,ux,4.15,uz+out*.03,yaw)}
  // Condensers on the side wall towards the next building, with their pipes.
  const sx=b.x+(i%2?1:-1)*(b.w/2+.18),zz=b.z+out*(b.d/2-1.6)
  for(let n=0;n<2;n++){
   const y=3.9+n*1.7;if(y>b.h-.8)break
   k.box(0xe7e9e6,sx,y,zz,.32,.62,.82);k.cyl(0x9aa3a9,sx+(i%2?.17:-.17),y,zz,.22,.02,14,1,0,0,PI/2)
   k.box(0x6c757b,sx+(i%2?.16:-.16),y,zz,.02,.05,.6);k.box(0x8a9399,sx,y-.4,zz,.36,.04,.9)
   k.box(0xd8d4cc,sx-(i%2?.12:-.12),(y+b.h-.3)/2,zz+.36,.06,b.h-.3-y,.06)
  }
 })
 const signs=lightsUp(new T.MeshStandardMaterial({map:sheet(),roughness:.55,emissive:0xffffff,emissiveIntensity:.08,transparent:true,alphaTest:.05}),{emissive:[.08,1.15]})
 signs.emissiveMap=signs.map
 const signMesh=new T.Mesh(mergeGeometries(cards,false)!,cutaway(signs));signMesh.name='city-shop-signs';root.add(signMesh)
 const front=k.mesh('city-shopfronts',finish(cutaway(new T.MeshStandardMaterial({vertexColors:true,roughness:.7})),true));root.add(front)
 // After dark the panes glow with the lit shop behind them.
 const pane=glass.mesh('city-shop-glass',lightsUp(new T.MeshStandardMaterial({vertexColors:true,roughness:.08,metalness:.2,transparent:true,opacity:.32,depthWrite:false,emissive:0xffd9a0,emissiveIntensity:0}),{emissive:[0,1],opacity:[.32,.7]}))
 pane.renderOrder=2;root.add(pane)
 return {signs,front,pane}
}
