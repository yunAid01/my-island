import * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'
import {mineralGrain} from './duel-grain.ts'
import {laneInlays} from './duel-inlay.ts'
import {skyline} from './duel-skyline.ts'

type Island=Exclude<Region,'home'>
type Point=[number,number,number]
type XY=[number,number]
type Stamp=(x:number,y:number,layer:number)=>Point
const {sin,cos,PI}=Math,tau=2*PI
const sides=[-1,1]
// Capstone, dark joints, tile, silk, bright metal, enamel, emblem highlight.
const themes:Record<Island,[number,number,number,number,number,number,number]>={
 lava:[0x634258,0x33263f,0x987675,0x552c40,0xf7b460,0xe38c46,0xffde92],
 sky:[0x70a2c4,0x465782,0xaed9d9,0x4383a3,0xffca61,0x76d5e6,0xfff6d9],
 ice:[0x527cab,0x304775,0x94c1dd,0x426f9b,0x86faff,0x6fbbea,0xf1ffff],
 amazon:[0x417969,0x193d45,0x99b87f,0x158061,0xffca62,0x68bd60,0xd9ed88],
 deep:[0x386475,0x27365c,0x729c9e,0x4b537f,0x96f6e7,0xf4988d,0xffedc7],
 desert:[0xb36c49,0x663947,0xe3b276,0x14777c,0xffda75,0x35b2a8,0xfff1ab],
 squirrel:[0xa6693e,0x593538,0xd6a56b,0x995031,0xffc977,0xea8042,0xffedc5],
 moon:[0x64548e,0x302847,0x887fbc,0x514778,0xffcc65,0xf6b544,0xffeba4]
}
const polar=(a:number,r:number,y:number):Point=>[sin(a)*r,y,cos(a)*r]

// One vertex-painted batch for the walkable mosaic, one for the balustrade and gallery.
function stonework(){
 const positions:number[]=[],shades:number[]=[],color=new T.Color()
 function tri(c:number,a:Point,b:Point,d:Point,gain=1){
  positions.push(...a,...b,...d)
  color.setHex(c).multiplyScalar(gain)
  for(let i=0;i<3;i++)shades.push(color.r,color.g,color.b)
 }
 function quad(c:number,a:Point,b:Point,d:Point,e:Point,gain=1){
  tri(c,a,b,d,gain);tri(c,a,d,e,gain)
 }
 function band(c:number,a:number,b:number,ri:number,ro:number,y:number,gain=1){
  quad(c,polar(a,ri,y),polar(a,ro,y),polar(b,ro,y),polar(b,ri,y),gain)
 }
 function wall(c:number,a:number,b:number,r:number,y:number,h:number,gain=1){
  quad(c,polar(a,r,y),polar(b,r,y),polar(b,r,h),polar(a,r,h),gain)
 }
 function mesh(name:string){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(shades,3))
  g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86}))
  m.name=name;m.receiveShadow=true;m.castShadow=name==='duel-stands'
  return m
 }
 return {tri,quad,band,wall,mesh}
}
export type Stone=ReturnType<typeof stonework>

// The same hand-cut device is set into the floor and stitched onto the high banners.
function crest(g:Stone,id:Island,map:Stamp){
 const [,ink,,cloth,metal,accent,pale]=themes[id]
 function inlay(c:number,layer:number,path:XY[]){
  const tris=T.ShapeUtils.triangulateShape(path.map(p=>new T.Vector2(...p)),[])
  const points=path.map(([x,y])=>map(x,y,layer))
  for(const t of tris)g.tri(c,points[t[0]!]!,points[t[1]!]!,points[t[2]!]!)
 }
 function star(x:number,y:number,r:number,n:number,c:number,layer=2){
  inlay(c,layer,Array.from({length:2*n},(_,i)=>{
   const d=i%2?r*.4:r
   return [x+d*sin(PI*i/n),y+d*cos(PI*i/n)]
  }))
 }
 if(id==='lava'){
  inlay(accent,1,[[-.26,-.84],[-.65,-.51],[-.73,-.24],[-.58,.32],[-.42,.04],[-.14,.47],[-.24,.96],[.16,.71],[.42,.21],[.36,-.04],[.65,.23],[.71,-.3],[.47,-.73],[.09,-.87]])
  inlay(metal,2,[[-.25,-.73],[-.44,-.37],[-.28,-.07],[-.17,-.22],[.07,.49],[.41,-.35],[.21,-.73]])
  inlay(pale,3,[[-.16,-.62],[.1,-.12],[.18,-.56],[.05,-.78]])
 }else if(id==='sky'){
  for(const s of sides){
   for(let i=0;i<4;i++){
    const x=.99-i*.133,y=.56-i*.274
    inlay(i%2?pale:accent,1,[[.12*s,y-.22],[s*x,y],[s*(x-.11),y-.19],[s*(x-.25),y-.25],[.15*s,y-.33]])
   }
  }
  star(0,.07,.58,4,metal);star(0,.07,.34,4,pale,3)
 }else if(id==='ice'){
  for(let j=0;j<6;j++){
   const a=tau*j/6,x=sin(a),y=cos(a)
   const arm=(u:number,v:number):XY=>[x*u+y*v,y*u-x*v]
   inlay(pale,1,[arm(.12,-.045),arm(.84,-.045),arm(1,0),arm(.84,.045),arm(.12,.045)])
   for(const s of sides)inlay(metal,2,[arm(.4,.04*s),arm(.617,.27*s),arm(.74,.27*s),arm(.517,.04*s)])
  }
  star(0,0,.47,6,accent,3);star(0,0,.29,6,pale,4)
 }else if(id==='amazon'){
  for(const s of sides){
   const edge:XY[]=[[0,-.82],[.4,-.68],[.73,-.27],[.27,-.43],[.76,-.11],[.8,.18],[.32,.03],[.7,.35],[.62,.58],[.24,.36],[.45,.72],[0,.98]]
   inlay(s<0?accent:pale,1,edge.map(([x,y])=>[s*x,y]))
  }
  inlay(metal,2,[[-.05,-.96],[.05,-.96],[0,.91]])
 }else if(id==='deep'){
  for(let i=-4;i<=4;i++){
   const a=i*.242
   const tip=(b:number,r:number):XY=>[r*sin(b),-.42+r*cos(b)]
   inlay(i%2?accent:pale,1,[[0,-.44],tip(a-.117,.9),tip(a-.075,1.06),tip(a,1.12),tip(a+.075,1.06),tip(a+.117,.9)])
  }
  inlay(accent,2,[[-.32,-.66],[-.11,-.33],[.11,-.33],[.32,-.66]])
  star(0,-.3,.28,4,metal,3)
 }else if(id==='desert'){
  for(const s of sides)for(let j=0;j<5;j++){
   const x=s*(1-.1*j),y=.45-.17*j
   inlay(j%2?metal:accent,1,[[s*.24,y-.18],[x,y],[x*.9,y-.153],[s*.24,y-.316]])
  }
  inlay(metal,2,[[0,.49],[.34,.15],[.24,-.47],[0,-.77],[-.24,-.47],[-.34,.15]])
  inlay(cloth,3,[[0,.35],[.22,.1],[0,-.62],[-.22,.1]])
  star(0,.674,.26,8,pale,3)
 }else if(id==='squirrel'){
  inlay(accent,1,[[-.54,.12],[.55,.12],[.51,-.44],[.32,-.69],[0,-.93],[-.36,-.69],[-.51,-.38]])
  inlay(pale,2,[[-.71,.15],[-.55,.5],[-.09,.63],[.09,.9],[.27,.83],[.16,.58],[.55,.49],[.7,.13],[.54,.02],[-.55,.02]])
  for(const x of [-.38,0,.38])inlay(ink,3,[[x-.1,.32],[x,.43],[x+.1,.32],[x,.2]])
  inlay(metal,2,[[-.41,-.12],[-.28,-.12],[-.25,-.53],[-.38,-.4]])
 }else{
  const arc:XY[]=[]
  for(let i=0;i<=22;i++){
   const a=.48+i*(2*PI-.96)/22
   arc.push([.84*cos(a),.84*sin(a)])
  }
  for(let j=0;j<=16;j++){
   const a=-.68-j*(2*PI-1.36)/16
   arc.push([.267+.614*cos(a),.614*sin(a)])
  }
  inlay(pale,1,arc)
  star(.4,.08,.27,5,metal);star(.9,.51,.125,4,accent)
 }
}

function mosaic(id:Island){
 const [stone,ink,tile,cloth,metal,accent,pale]=themes[id]
 const g=stonework()
 const n=128
 for(let i=0;i<n;i++){
  const a=tau*i/n,b=tau*(i+1)/n
  g.tri(stone,[0,-.009,0],polar(a,20.4,-.009),polar(b,20.4,-.009),.8)
  // Lay a small, chamfered medallion flush with the pavers. The edge is
  // deliberately quieter than the moving attack indicators above it.
  g.tri(cloth,[0,.004,0],polar(a,3.581,.004),polar(b,3.581,.004),.86)
  g.band(metal,a,b,3.581,3.667,.003,.81)
  g.band(ink,a,b,3.667,3.784,.003)
  g.band(stone,a,b,3.784,4.696,.002,.92+.096*cos((i>>2)*3.67))
  g.band(metal,a,b,4.696,4.71,.001,.86)
  g.band(stone,a,b,4.71,4.87,0,1.26)
  g.band(ink,a,b,4.87,5.37,0,1.29)
  g.band(metal,a,b,5.37,5.47,0,.691)
  g.band(ink,a,b,16.82,17.04,0)
  g.band(metal,a,b,17.04,17.17,0)
  g.band(stone,a,b,17.17,19.34,0)
  g.band(metal,a,b,19.34,19.52,0)
  g.band(ink,a,b,19.52,20.25,0)
  if(i%4===0)g.band(metal,a+.006,b-.006,4.994,5.211,.012,.762)
  if(i%2===0)g.band(tile,a+.003,b+tau/n-.003,3.818,3.91,.011,.83)
  if(i%4===1)g.band(ink,a+.005,a+.018,3.935,4.662,.012,.83)
  if(i%2===0)g.band(i%4?cloth:stone,a+.003,b+tau/n-.003,19.57,20.24,.009)
 }
 // Stagger the long joints so that the central fighting area stays easy to read.
 for(let j=0;j<6;j++){
  const r=5.47+j*1.892,n=24+j*5
  for(let i=0;i<n;i++){
   const a=tau*(i+(j%2)*.5)/n,b=a+tau/n
   for(let k=0;k<5;k++){
    const start=a+(b-a)*k/5
    const from=start+(k===0?.019/r:0),to=start+(b-a)/5-(k===4?.019/r:0)
    const gain=.946+.052*cos(1.67*i+4*j)-.045*j*.52
    g.band(tile,from,to,r+.026,r+1.859,0,gain)
    g.band(tile,from,to,r+.014,r+.052,.002,gain*1.12)
    g.band(tile,from,to,r+1.85,r+1.874,.002,gain*.748)
   }
  }
 }
 for(let i=0;i<48;i++){
  const a=tau*i/48
  const kite=(c:number,r:number,h:number,w:number,y:number)=>{
   g.quad(c,polar(a,r-h,y),polar(a-w,r,y),polar(a,r+h,y),polar(a+w,r,y))
  }
  kite(i%3?metal:pale,18.26,.89,.048,.012)
  kite(i%3?cloth:accent,18.26,.526,.027,.023)
  if(i%6===0){
   kite(stone,6.69,1.21,.111,.012)
   kite(metal,6.47,.77,.081,.024)
   kite(ink,6.244,.486,.043,.036)
  }
 }
 crest(g,id,(x,y,k)=>[x*3.17,.004+k*.011,-y*3.17])
 laneInlays(g,id,themes[id])
 const floor=g.mesh('duel-floor')
 floor.material.map=mineralGrain(floor.geometry,id)
 return floor
}

function gallery(id:Island){
 const [stone,ink,tile,cloth,metal,accent,pale]=themes[id]
 const g=stonework()
 function lathe(a:number,r:number,c:number,y:number,h:number,base:number,top:number,n=6,lean=0){
  const [x,,z]=polar(a,r,0)
  const point=(i:number,t:number):Point=>{
   const u=a+tau*i/n,d=t?top:base
   return [x+d*sin(u)+t*lean*cos(a),y+t*h,z+d*cos(u)-t*lean*sin(a)]
  }
  for(let i=0;i<n;i++){
   const A=point(i,0),B=point(i+1,0),C=point(i+1,1),D=point(i,1)
   g.tri(c,A,B,C)
   if(top){
    g.tri(c,A,C,D)
    g.tri(c,C,[x+lean*cos(a),y+h,z-lean*sin(a)],D,1.12)
   }
  }
 }
 // Hand-set pennants with a raised hem, fluted fabric and a mirrored crest.
 function standard(a:number,r:number,high:number,large:boolean){
  const h=large?3.36:2.16,w=large?1.335:.78
  const face=(x:number,y:number,k=0):Point=>{
   const z=r-.18-.12*cos(3.8*x)-k*.024
   return [sin(a)*z-x*w*cos(a),high+.37*h*y-.405*h,cos(a)*z+x*w*sin(a)]
  }
  for(const s of sides){
   const b=a+s*1.04*w/r
   lathe(b,r,ink,1.7,high-1.26,.084,.068)
   lathe(b,r,metal,high+.44,.45,.17,0)
  }
  for(let i=-6;i<6;i++){
   const x=i/6,u=x+1/6
   const bottom=(t:number)=>-1.572+.65*Math.abs(t)
   const tint=i===-6||i===5?metal:cloth
   g.quad(tint,face(x,1.07),face(x,bottom(x)),face(u,bottom(u)),face(u,1.07),.94+.16*cos(i*1.9))
   for(const v of [0,1]){
    const edge=(t:number)=>v?1.07:bottom(t)
    g.quad(metal,face(x,edge(x),1),face(u,edge(u),1),face(u,edge(u)+.084,1),face(x,edge(x)+.084,1))
   }
  }
  crest(g,id,(x,y,k)=>face(.798*x,.765*y,k+5))
 }
 for(let i=0;i<64;i++){
  const a=(i-.5)*tau/64,b=(i+.5)*tau/64
  const front=cos(i*tau/64)>.47,high=front?.235:.56
  // Downward courses taper to an inset skirt so no sky leaks around the floor.
  g.wall(ink,a,b,20.919,-1.42,.01)
  g.wall(stone,a,b,21,-1.23,-.28,i%2?.81:.99)
  g.wall(metal,a,b,21.012,-.45,-.35)
  g.band(ink,a,b,20.08,21.02,.016)
  for(const [lo,hi,ri,ro,c] of [[.01,high,20.13,20.96,i%2?stone:tile],[high,high+.084,20.07,21.02,metal]] as const){
   const l=a+.001,u=b-.001
   g.wall(c,l,u,ri,lo,hi);g.wall(c,l,u,ro,lo,hi)
   g.band(c,l,u,ri,ro,hi)
   for(const t of [l,u])g.quad(c,polar(t,ri,lo),polar(t,ro,lo),polar(t,ro,hi),polar(t,ri,hi),.81)
  }
  if(i%2)continue
  const angle=tau*i/64,h=front?.51:1.51
  lathe(angle,20.57,ink,high,h-high,.22,.167)
  lathe(angle,20.57,metal,h,.11,.26,.235)
  lathe(angle,20.57,accent,h+.11,front?.21:.42,.214,0,5)
  if(!front&&cos(angle+tau/32)<=.47){
   for(const y of [.913,1.28]){
    g.wall(cloth,angle,angle+tau/32,20.57,y-.095,y+.052)
    g.band(metal,angle,angle+tau/32,20.51,20.63,y+.052)
   }
  }
 }
 // Three curved terraces, with a stair aisle between each pair of seating bays.
 for(let row=0;row<3;row++){
  const r=21.08+row*1.388,y=.76+row*.68
  for(let i=-29;i<29;i++){
   const a=PI+i*.042,b=a+.042
   const aisle=(i+29)%10===8||(i+29)%10===9
   g.wall(stone,a,b,r,-.96,y)
   g.wall(ink,a,b,r+1.388,-.96,y)
   g.band(aisle?tile:stone,a,b,r,r+1.388,y)
   g.band(aisle?stone:metal,a,b,r,r+.14,y+.015)
   if(aisle){
    g.wall(tile,a,b,r-.66,y-.34,y-.32)
    g.wall(stone,a,b,r-.66,y-.68,y-.34)
    g.band(tile,a,b,r-.66,r,y-.34)
    continue
   }
   g.wall(cloth,a,b,r+.36,y,y+.27)
   g.band(cloth,a,b,r+.36,r+1.11,y+.27)
   // Little cheering sprites in matching scarves, with faceted hats and pom-poms.
   if((i+row*3)%3===0)continue
   const t=a+.021,base=r+.716
   const cap=[metal,accent,cloth,pale][(i+row+32)%4]!
   const lift=.035*cos(13*i+row)
   lathe(t,base,cap,y+.27,.44,.285,.206,5)
   lathe(t,base,pale,y+.61,.4,.27,.239,7)
   lathe(t,base,cap,y+.919,.312+lift,.329,.054,7,.09)
   lathe(t,base,metal,y+1.229+lift,.105,.083,0,5)
   for(const s of sides){
    lathe(t+s*.0043,base-.239,ink,y+.755,.103,.046,.04,4)
    if((i+row)%2===0)lathe(t+s*.014,base,cap,y+.462,.365,.076,.104,4,s*.11)
   }
  }
 }
 for(let i=-3;i<=3;i++){
  if(i===0)continue
  const a=PI+i*.398,r=24.89
  const high=i===0?7.95:i%2?5.94:6.78
  standard(a,r,high,i%2===0)
 }
 // Each island's gate piers echo its material and silhouette.
 for(const s of sides){
  const a=PI+s*1.325,r=22.74
  for(const [y,h,b,t,c] of [[-1,1.92,1.456,1.24,ink],[.92,.25,1.41,1.32,metal],[1.17,2.3,1.25,.875,stone],[3.47,.24,.996,1.17,metal],[3.71,.38,1.148,.775,cloth]] as const)
   lathe(a,r,c,y,h,b,t,8)
  if(id==='amazon'||id==='squirrel'){
   lathe(a,r,ink,4.09,.99,.41,.25)
   for(let j=-2;j<=2;j++){
    const k=Math.abs(j)
    lathe(a+.031*j,r,accent,4.86-k*.29,1.47-k*.208,.614,0,5,j*.475)
   }
   if(id==='squirrel')lathe(a,r,metal,5.19,.37,.69,.39,7)
  }else if(id==='sky'||id==='desert'||id==='moon'){
   const n=id==='moon'?8:id==='desert'?4:6
   lathe(a,r,accent,4.09,1.098,.824,.725,n)
   lathe(a,r,metal,5.188,id==='desert'?.811:1.347,.819,0,n)
   lathe(a,r,pale,6.163,.722,.163,0,5)
  }else{
   for(let j=-1;j<=1;j++){
    const h=id==='deep'?1.54:2.13
    lathe(a+j*.018,r,accent,4.09,h-(j?.64:0),.36,0,id==='lava'?4:6,j*.559)
   }
  }
 }
 skyline(g,id,themes[id])
 return g.mesh('duel-stands')
}

export function duelGround(parent:T.Group,id:Island):()=>void{
 const floor=mosaic(id),stands=gallery(id)
 parent.add(floor,stands)
 let closed=false
 return ()=>{
  if(closed)return
  closed=true
  floor.material.map?.dispose()
  for(const piece of [floor,stands]){
   piece.removeFromParent()
   piece.geometry.dispose()
   piece.material.dispose()
  }
 }
}
