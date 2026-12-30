import * as T from 'three'
import {joiner} from '../parts/house-kit.ts'
import type {BarrelKind} from '../../world/gifts/gift-store.js'

// The four gift barrels. All are open at the top, so the gifts can show.
type Kit=ReturnType<typeof joiner>
type Rows=readonly (readonly [radius:number,height:number])[]
const full=Math.PI*2
const turned=(k:Kit,color:number,rows:Rows,shade?:(p:T.Vector3,n:T.Vector3)=>number,from=0,length=full,segments=36)=>{
 const g=new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),segments,from,length)
 k.put(g,color,0,0,0,undefined,shade?0:.03,shade);g.dispose()
}
// Staves bend together from foot to lip and fold over into the inside wall.
function staves(k:Kit,colors:readonly number[],outer:Rows,thick:number,deep:number,count:number){
 const lip=outer[outer.length-1]!
 const inner=[...outer].reverse().filter(([,h])=>h>deep).map(([r,h])=>[r-thick,h] as const)
 const rows=[...outer,[lip[0]-thick*.25,lip[1]+.018],[lip[0]-thick*.75,lip[1]+.018],...inner,[outer[0]![0]-thick,deep]] as Rows
 const step=full/count
 for(let i=0;i<count;i++)turned(k,colors[i%colors.length]!,rows,undefined,i*step+.012,step-.024,3)
 turned(k,0x3b2418,[[outer[0]![0]-.03,.02],...outer.slice(1).map(([r,h])=>[r-.024,Math.min(h,lip[1]-.012)] as const),...inner.map(([r,h])=>[r+.014,Math.min(h,lip[1]-.012)] as const)])
}
const radius=(rows:Rows,y:number)=>{
 const j=Math.max(1,rows.findIndex(([,h])=>h>=y)),[r0,h0]=rows[j-1]!,[r1,h1]=rows[j]!
 return r0+(r1-r0)*(y-h0)/(h1-h0)
}
function hoop(k:Kit,color:number,rows:Rows,y:number,high:number){
 const a=radius(rows,y),b=radius(rows,y+high)
 turned(k,color,[[a-.02,y],[a+.018,y+.004],[b+.018,y+high-.004],[b-.02,y+high]])
 // One rivet pair closes the band at the front.
 for(const s of [-1,1])k.ball(0xe9d3a0,s*.05,y+high/2,(a+b)/2+.016,.014,.014,.01)
}
const floor=(k:Kit,color:number,r:number,y:number)=>turned(k,color,[[r,y],[0,y]])
const rope=(k:Kit,points:readonly (readonly [number,number,number])[],r=.028)=>{
 const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),18,r,7)
 k.put(g,0xd8b985,0,0,0,undefined,0,p=>.9+.16*Math.sin((p.x+p.y*1.6+p.z)*90));g.dispose()
}
// A painted plate on the front tells the barrels apart from far away.
function plate(k:Kit,color:number,y:number,z:number,lean:number,mark:(k:Kit)=>void){
 k.within(0,y,z,{rx:lean},()=>{k.box(0x6d4630,0,0,0,.44,.33,.035);k.box(color,0,0,.018,.38,.27,.02);k.within(0,0,.034,{},()=>mark(k))})
}
function cropBarrel(k:Kit){
 const rows:Rows=[[.4,0],[.455,.16],[.495,.36],[.51,.52],[.495,.68],[.455,.88],[.41,1.02]]
 staves(k,[0xb57a48,0xa96d3f,0xc08654,0xb07345],rows,.055,.62,14)
 for(const [y,h] of [[.06,.075],[.3,.06],[.68,.06],[.9,.075]] as const)hoop(k,0x6a6f73,rows,y,h)
 floor(k,0x5a3823,.45,.63)
 plate(k,0xf3e3bd,.51,.525,0,k=>{
  k.within(-.01,-.02,0,{rz:-.62},()=>{const g=new T.ConeGeometry(.052,.21,12);k.put(g,0xe9833a,0,0,.012,{rx:Math.PI});g.dispose()
   for(const s of [-1,0,1])k.box(0x5d9a48,s*.026,.135-Math.abs(s)*.012,.012,.02,.085,.018,{rz:-s*.42})})
 })
}
function fishTub(k:Kit){
 const rows:Rows=[[.47,0],[.51,.18],[.55,.36],[.585,.54],[.6,.62]]
 staves(k,[0xd3a56f,0xc99a63,0xdcb07b],rows,.055,.4,18)
 hoop(k,0x2f7fa3,rows,.07,.09);hoop(k,0x2f7fa3,rows,.43,.09)
 // Water stands a hand below the lip; pale rings lie where it meets the wood.
 turned(k,0x58b7cf,[[.535,.47],[.44,.472],[.2,.466],[0,.47]],p=>{const r=Math.hypot(p.x,p.z);return r>.5?1.3:.94+.12*Math.sin(r*26+Math.atan2(p.z,p.x)*3)})
 for(const s of [-1,1]){
  k.box(0x8a5a35,s*.615,.58,0,.06,.24,.2)
  rope(k,[[s*.64,.6,-.07],[s*.72,.5,-.075],[s*.745,.42,0],[s*.72,.5,.075],[s*.64,.6,.07]])
 }
 plate(k,0xeaf6f4,.275,.555,-.18,k=>{
  const body=new T.SphereGeometry(1,16,10);k.put(body.clone().scale(.105,.058,.016),0x3c90b5,-.02,0,.004);body.dispose()
  const tail=new T.Shape([new T.Vector2(0,0),new T.Vector2(.085,.065),new T.Vector2(.062,0),new T.Vector2(.085,-.065)])
  const g=new T.ExtrudeGeometry(tail,{depth:.014,bevelEnabled:false});k.put(g,0x2f7fa3,.068,0,-.002);g.dispose()
  k.ball(0x20323c,-.078,.014,.018,.011,.011,.006)
 })
}
function fruitCrate(k:Kit){
 const w=.56,d=.43,pale=0xe2b778
 for(const x of [-1,1])for(const z of [-1,1])k.box(0xa56d3d,x*(w-.045),.31,z*(d-.045),.085,.62,.085)
 k.box(0xb98550,0,.05,0,w*2-.06,.05,d*2-.06)
 for(let i=0;i<3;i++){
  const y=.125+i*.19
  for(const s of [-1,1]){k.box(pale,0,y,s*(d+.012),w*2+.05,.15,.045,undefined,.09);k.box(pale,s*(w+.012),y,0,.045,.15,d*2-.02,undefined,.09)}
  for(const x of [-1,1])for(const s of [-1,1])for(const e of [-.035,.035])k.ball(0x6b4a34,x*(w-.045),y+e,s*(d+.037),.012,.012,.008)
 }
 // Straw lies under the fruit.
 for(let i=0;i<44;i++)k.box(i%3?0xe9cf87:0xd9b866,(k.roll()-.5)*.92,.36+k.roll()*.05,(k.roll()-.5)*.68,.2+k.roll()*.12,.012,.016,{ry:k.roll()*3.1,rz:(k.roll()-.5)*.3})
 k.box(0xc99f58,0,.34,0,w*2-.12,.03,d*2-.12)
 for(const s of [-1,1])rope(k,[[s*(w+.03),.5,-.13],[s*(w+.1),.42,-.09],[s*(w+.12),.39,0],[s*(w+.1),.42,.09],[s*(w+.03),.5,.13]])
 plate(k,0xfff1d6,.315,d+.05,0,k=>{
  const g=new T.LatheGeometry([[0,-.07],[.045,-.082],[.085,-.045],[.095,.01],[.075,.06],[.03,.072],[0,.052]].map(([r,h])=>new T.Vector2(r!,h!)),18)
  g.scale(1,1,.22);k.put(g,0xd9473d,0,-.012,.004);g.dispose()
  k.box(0x6b4a34,.006,.082,.008,.013,.05,.012,{rz:-.2});k.ball(0x5d9a48,.042,.086,.008,.034,.015,.007,{rz:.42})
 })
}
function fieldBasket(k:Kit){
 const rows:Rows=[[.33,0],[.4,.06],[.46,.2],[.485,.34],[.475,.46],[.46,.52]]
 // Over and under: neighbours in a row and rows above each other alternate.
 const weave=(p:T.Vector3)=>{const a=Math.atan2(p.z,p.x)/full*30,row=Math.floor(p.y/.052),u=((a+row*.5)%1+1)%1,v=p.y/.052-row;return .62+.5*Math.sin(u*Math.PI)*Math.sin(Math.max(.12,v)*Math.PI)}
 const fine:[number,number][]=[];for(let y=0;y<=.52;y+=.0173)fine.push([radius(rows,Math.max(.001,y)),y])
 turned(k,0xc89455,fine,weave,0,full,90)
 turned(k,0x9d6c3b,[[.46,.5],[.42,.5],[.36,.3],[0,.28]])
 // A braided rim and one tall handle of two twisted canes.
 for(const s of [0,1]){
  const points=Array.from({length:61},(_,i)=>{const a=i/60*full,t=a*11+s*Math.PI;return new T.Vector3(Math.cos(a)*(.468+.018*Math.cos(t)),.525+.018*Math.sin(t),Math.sin(a)*(.468+.018*Math.cos(t)))})
  const rim=new T.TubeGeometry(new T.CatmullRomCurve3(points,true),110,.02,5,true);k.put(rim,s?0xb27c43:0xd8a767,0,0,0,undefined,0);rim.dispose()
  const arch=Array.from({length:33},(_,i)=>{const a=i/32*Math.PI,t=a*9+s*Math.PI;return new T.Vector3(Math.cos(a)*.465+.017*Math.cos(t)*Math.cos(a),.46+Math.sin(a)*.62,.017*Math.sin(t))})
  const handle=new T.TubeGeometry(new T.CatmullRomCurve3(arch),52,.021,5);k.put(handle,s?0xb27c43:0xd8a767,0,0,0,undefined,0);handle.dispose()
 }
 // A gingham cloth hangs over the front of the rim.
 const cloth=new T.LatheGeometry([[.508,.36],[.52,.46],[.505,.548],[.455,.56],[.4,.47]].map(([r,h])=>new T.Vector2(r!,h!)),30,-.62,1.24)
 k.put(cloth,0xf0687f,0,0,0,undefined,0,p=>(Math.floor(Math.atan2(p.x,p.z)*11)+Math.floor(p.y*18))%2?1.32:1);cloth.dispose()
}
const build:Record<BarrelKind,(k:Kit)=>void>={fishtub:fishTub,fruitcrate:fruitCrate,cropbarrel:cropBarrel,fieldbasket:fieldBasket}
const made=new Map<BarrelKind,T.Mesh>()
export function barrelModel(kind:BarrelKind){
 let model=made.get(kind)
 if(!model){
  const k=joiner(kind.length*13+5);build[kind](k)
  model=k.bake('gift-'+kind)
  made.set(kind,model)
 }
 const root=new T.Group();root.name='yard-'+kind
 const copy=new T.Mesh(model.geometry,model.material);copy.castShadow=copy.receiveShadow=true;copy.name=model.name
 root.add(copy)
 return root
}
