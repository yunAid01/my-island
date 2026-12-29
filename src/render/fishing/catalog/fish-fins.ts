import * as T from 'three'
import {shark,type Livery} from './fish-livery.ts'

const {sin,cos,PI,abs,pow}=Math
const tau=2*PI
const V=(x:number,y:number,z=0)=>new T.Vector3(x,y,z)
const ink=new T.Color(0x14213b),cream=new T.Color(0xfff4cd),white=new T.Color(0xfffdf1)
const cherry=new T.Color(0xe45a50)

// A sheet may be folded, scalloped or rolled into a tube. Baking the colours
// into the vertices lets each articulated subassembly draw as a single mesh.
class Parts {
 private pos:number[]=[]
 private colors:number[]=[]
 private faces:number[]=[]
 sheet(cols:number,rows:number,at:(u:number,v:number)=>T.Vector3,dye:(u:number,v:number)=>T.Color){
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,v=j/rows
   const p=at(u,v),c=dye(u,v)
   const b=this.pos.length/3,a=b-cols-1
   this.pos.push(p.x,p.y,p.z)
   this.colors.push(c.r,c.g,c.b)
   if(i&&j)this.faces.push(a-1,b-1,b,a-1,b,a)
  }
 }
 bead(c:T.Color,o:T.Vector3,x:number,y:number=x,z:number=x,segments=10){
  this.sheet(segments,6,(u,v)=>{
   const a=u*tau,b=PI*(v-.5)
   return V(cos(a)*x*cos(b),y*sin(b),sin(a)*z*cos(b)).add(o)
  },()=>c)
 }
 filament(c:T.Color,width:number,path:T.Vector3[],taper=.4){
  const curve=new T.CatmullRomCurve3(path)
  const segments=(path.length-1)*3
  const frames=curve.computeFrenetFrames(segments,false)
  this.sheet(5,segments,(u,v)=>{
   const i=Math.round(v*segments),r=width*(1+(taper-1)*v)
   return curve.getPoint(v).addScaledVector(frames.normals[i]!,cos(u*tau)*r)
    .addScaledVector(frames.binormals[i]!,sin(u*tau)*r)
  },()=>c)
 }
 build(){
  if(!this.faces.length)return null
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
  geo.setIndex(this.faces)
  geo.computeVertexNormals()
  return geo
 }
}

function membrane(parts:Parts,p:Livery,rays:number,at:(u:number,v:number,ridge:number)=>T.Vector3){
 const {base,fin,pearl}=p
 const tip=pearl.clone().lerp(white,.25),rib=fin.clone().lerp(ink,.32)
 const web=new T.Color()
 parts.sheet(rays*3,8,(u,v)=>at(u,v,cos(tau*rays*u)),(u,v)=>{
  web.copy(base).lerp(fin,.42+.58*v)
  if(v>=.99)return tip
  if(v===.75)web.lerp(pearl,.59)
  return cos(tau*rays*u)>.95?web.lerp(rib,.5):web
 })
}

function tailFan(p:Livery){
 const parts=new Parts(),{kind,variation,name}=p
 if(kind==='horse'||kind==='ray')return null
 const medaka=p.form==='medaka',sailShape=p.form==='sailfish'
 const fan=kind==='guppy'&&!medaka,snub=kind==='puffer'||kind==='flat'||kind==='angler'
 const eel=kind==='eel',ribbon=/리본|은하꼬리|금붕어|베타/.test(name)
 const crescent=/연어|빙어|돛새치|숭어|농어|송어|날치|정어리/.test(name)
 const h=(medaka?.11:sailShape?.235:shark(name)?.32:fan?.267:eel?.064:snub?.12:crescent?.205:.156)*(.89+.22*variation)
 const reach=(medaka?.17:sailShape?.355:shark(name)?.36:fan?.395:eel?.134:snub?.211:.269)*(.95+.14*variation)
 const lobes=fan?10:eel?5:8
 const notch=medaka?.08:sailShape?.77:shark(name)?.69:crescent?.68:fan?.12:snub?-.11:eel?-.17:.2+.24*variation
 membrane(parts,p,lobes,(u,v,ridge)=>{
  const s=u*2-1
  const split=1-notch*(1-pow(abs(s),1.5))
  const scallop=ribbon?.13*sin(u*PI*5)**2:.025*ridge
  const x=-.036+v*reach*(split+scallop-(fan?.21:snub?.16:.014)*s*s)
  return V(x,s*(.026+(h-.026)*v)*(shark(name)&&s<0?.73:1)+v*v*.016*sin(tau*u),
   (.005*ridge+.022*sin(s*PI))*v)
 })
 if(ribbon)for(const s of [-1,1]){
  parts.filament(p.pearl,.009,[V(.01,.018*s),V(reach*.49,h*.55*s,.02*s),
   V(reach*.87,h*.96*s),V(reach*1.18,h*1.09*s,-.03*s)],.12)
 }
 return parts.build()
}

type At=(row:number,ring:number)=>T.Vector3
function pectoral(p:Livery){
 const {kind,name}=p
 if(kind==='flat'||kind==='ray')return null
 const glide=/날치|감펭|날개/.test(name),fan=kind==='guppy',horse=kind==='horse'
 const w=p.form==='medaka'?.105:shark(name)?.285:glide?.363:horse?.097:kind==='puffer'?.124:fan?.181:.15+.048*p.variation
 const parts=new Parts()
 membrane(parts,p,5,(u,v,ridge)=>{
  const curve=1-.35*(u-.48)**2+.025*ridge
  return V(v*w*curve,v*w*((u-.52)*(glide?.94:.76)-.32)+(u-.5)*.034,
   (.006*ridge+.016*sin(v*PI))*v)
 })
 return parts.build()
}

// The median fins share the flexing dorsal and ventral lines of the skin.
// Each longitudinal column has an exact matching body station.
function median(p:Livery,at:At,last:number){
 const {kind,name}=p
 if(kind==='ray'||kind==='horse')return null
 const parts=new Parts(),flat=kind==='flat',eel=kind==='eel',gar=kind==='gar'
 const sail=/돛새치/.test(name),spiny=/감펭|볼락|피라냐|실러캔스/.test(name)
 const n=flat||eel?14:spiny?10:7
 const cowl=(p.form==='medaka'?.075:p.form==='sailfish'?.37:shark(name)?.38:sail?.32:spiny?.195:gar?.085:flat?.058:eel?.061:kind==='guppy'?.149:.116)*(.89+.26*p.variation)
 for(const side of [1,-1]){
  const start=flat?2:eel?4:side<0?7:sail||spiny?3:kind==='puffer'?7:4
  const end=shark(name)&&side===1?Math.min(last-3,start+4):last-(flat||eel?1:side<0?2:3)
  const h=side<0&&!flat&&!eel?cowl*(shark(name)?.18:sail?.21:.62):cowl
  membrane(parts,p,n,(u,v,ridge)=>{
   const k=start+u*(end-start),row=Math.floor(k),ring=side===1?0:8
   const base=at(row,ring).lerp(at(row+1,ring),k-row)
   const scallop=spiny?.28*ridge:.046*ridge
   const rise=Math.max(0,sin(PI*u))**(flat||eel?.56:p.form==='sailfish'?.59:.78)
   const taper=p.form==='sailfish'?1.95-1.66*u:shark(name)?1.48-1.08*u:sail?1.68-1.3*u:1.37-.67*u
   return base.add(V((flat||eel?.036:.096)*v*rise,
    side*(v*h*(rise*taper*(1+scallop)+.085)-.019),.014*v*(ridge+.45*sin(u*tau))))
  })
 }
 return {geo:parts.build()!,columns:n*3+1}
}

function portrait(p:Livery,at:At){
 const details=new Parts(),{kind,pearl,base,fin,name,variation}=p
 const horse=kind==='horse',flat=kind==='flat'||kind==='ray',gar=kind==='gar',eel=kind==='eel'
 const r=(gar?.037:eel?.041:kind==='angler'?.083:flat?.039:horse?.051:.058)*(.94+.14*variation)
 const eyeColor=pearl.clone().lerp(fin,.34),night=/심연|눈먼|심해/.test(name)
 const pupil=night?new T.Color(0x255492):ink
 for(const s of [-1,1]){
  const side=flat?1:s
  const eye=at(horse||gar?4:2,flat?(s===1?3:5):s===1?3:13)
  const lens=(dx:number,dy:number,z:number)=>eye.clone().add(V(dx*r,dy*r,side*r*z))
  details.bead(ink,lens(0,0,.03),r*1.16,r*1.21,r*.49,14)
  details.bead(cream,lens(0,0,.23),r*1.13,r*1.08,r*.47,14)
  details.bead(eyeColor,lens(-.08,0,.39),r*.94,r*.94,.44*r,14)
  details.bead(pupil,lens(-.125,.054,.63),r*.73,r*.79,r*.36,14)
  details.bead(white,lens(-.33,.39,.94),r*.24,r*.25,r*.105)
  details.bead(white,lens(.14,-.19,.99),r*.094)
  const z=(k:number)=>s===1?k:16-k
  if(!flat&&!horse&&!gar&&!eel){
   // The edge of the operculum curves around the pectoral root and tucks
   // back into the throat. Sample the same contours used for the skin.
   const gill=(shift:number)=>[.47,.11,0,.16,.61,.95].map((d,j)=>{
    const k=z(j+2)
    return at(4,k).lerp(at(3,k),d+shift).add(V(0,0,s*.005))
   })
   details.filament(base.clone().lerp(ink,.67),.007,gill(0),.54)
   details.filament(base.clone().lerp(pearl,.47),.006,gill(.123),.26)
   if(kind!=='puffer'&&kind!=='angler'){
    const root=at(6,z(7))
    membrane(details,p,4,(u,v,ridge)=>root.clone().add(V(
     v*(.09+.086*u)+.02*u,-v*(.1-.041*u)+.009*u,s*v*(.065+.012*ridge))))
   }
  }
  if(kind==='catfish'||/잉어|용어|아로와나|대구/.test(name)){
   const start=at(0,z(4)),length=kind==='catfish'?(p.form==='whiskered'?.20+.11*variation:.235):.112
   const c=kind==='catfish'?ink:fin
   for(const dir of (kind==='catfish'?[-1,1]:[1])){
    details.filament(c,.009,[start,start.clone().add(V(-.038,dir*.029,s*(p.form==='whiskered'?.108:.086))),
     start.clone().add(V(.012,dir*.057,s*.115)),start.clone().add(V(length*.58,-length*(dir===1?.48:1),s*length*.93))],.18)
   }
  }
 }
 const lip=at(0,8)
 if(kind==='angler'){
  const stalk=at(3,0)
  const lantern=stalk.clone().add(V(-.279,.1))
  details.filament(base.clone().lerp(ink,.56),.018,[stalk,stalk.clone().add(V(-.048,.169)),
   stalk.clone().add(V(-.195,.22)),lantern],.74)
  details.bead(new T.Color(0x2cbbb7),lantern,.077)
  details.bead(new T.Color(0xccfff2),lantern.add(V(-.012,-.027)),.073)
  for(let i=0;i<5;i++){
   const z=(i-2)*.021
   details.filament(cream,.012,[lip.clone().add(V(-.008,.039,z)),
    lip.clone().add(V(-.023,.069,z)),lip.clone().add(V(-.024,.115,z))],.06)
  }
 }
 if(horse){
  for(let i=0;i<5;i++){
   const base=at(4+i,0),w=(i-2)*.018
   details.filament(fin,.032,[base,base.clone().add(V(.022+w,.047)),
    base.clone().add(V(.047+w,.092-.012*i))],.09)
  }
  membrane(details,p,6,(u,v,ridge)=>V(.033+.166*v*(1-.8*(u-.5)**2),.16-.298*u+.025*ridge*v,ridge*.009))
 }
 if(kind==='puffer')for(let i=0;i<5;i++)for(let j=0;j<8;j++){
  const k=4+i,ring=(2*j+i%2)%16,a=at(k,ring),d=a.clone().sub(at(k,(ring+8)%16)).normalize()
  if(d.x<-.7)continue
  details.filament(pearl,.016,[a,a.clone().addScaledVector(d,.022),a.clone().addScaledVector(d,.052)],.04)
 }
 if(/달토끼/.test(name))for(const s of [-1,1]){
  const ear=at(4,s===1?1:15)
  details.filament(cream,.029,[ear,ear.clone().add(V(.019,.067,.018*s)),ear.clone().add(V(.064,.138,.057*s))],.24)
 }
 if(kind!=='ray'){
  const width=gar?.013:kind==='angler'?.069:.028
  const center=lip.clone().lerp(at(0,0),.42)
  details.bead(ink,center,width*.56,width*.49,width*1.28)
  details.bead(cherry.clone().lerp(base,.34),lip.clone().add(V(.001,.011)),width*.75,width*.43,width*1.17)
  details.bead(base.clone().lerp(cream,.16),center.clone().add(V(-.003,width*.63)),width*.69,width*.4,width*1.29)
 }
 return details.build()!
}

export function fishParts(p:Livery,at:At,last:number){
 const row=p.kind==='horse'?8:4
 return {face:portrait(p,at),tail:tailFan(p),wrist:pectoral(p),crest:median(p,at,last),
  shoulders:[at(row,12),at(row,4)]}
}
