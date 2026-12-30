import * as T from 'three'
import {type Island,type Point,sin,cos,PI,tau,sides,themes,polar} from './stone.ts'

type XY=[number,number]
type Stamp=(x:number,y:number,layer:number)=>Point
// One vertex-painted batch for the walkable mosaic, one for the balustrade and gallery.
export function stonework(){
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
export function crest(g:Stone,id:Island,map:Stamp){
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
