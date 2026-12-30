import * as T from 'three'
import {outward,sheet,type V} from '../../boats/boat-form.ts'
import {type Yard,type Build,cream,oak,walnut,gold,teal,still,piece,glows,cushion} from './parts.ts'

// Wide-wale corduroy: a rounded pad whose face rises and falls in ribs.
function ribbed(y:Yard,c:number,at:V,w:number,h:number,d:number,ribs:number,turn:V=[0,0,0]){
 const face=(s:number)=>(1-Math.abs(s)**5)
 y.put(outward(sheet(18,ribs*6,(u,v)=>{
  const a=u*Math.PI*2,x=v*2-1,k=.42,r=.5*face(x)**.3+.012*Math.abs(Math.sin(v*ribs*Math.PI))
  const cy=Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**k,cz=Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**k
  return [x*w/2,cy*h*r,cz*d*r]
 }),(x,h2,z)=>[x,h2,z]),c,at,turn)
}
const spines=[0xb5523f,0x3f7d74,0xd9a441,0x4d6f9c,0x8c5a86,0xe4d3ad,0x6d8b4f,0xc9764a]
export const bookcase:Build=(model,c)=>{
 piece(model,'case',y=>{
  y.slab(0x5f3a26,[0,1.34,-.3],[2.1,2.5,.06],.02)
  for(const s of [-1,1]){y.slab(c,[s*1.06,1.32,0],[.13,2.56,.7],.035);y.slab(oak,[s*1.06,1.32,.35],[.05,2.2,.03],.014)}
  y.slab(c,[0,.09,0],[2.3,.18,.76],.04);y.slab(c,[0,2.64,0],[2.28,.12,.78],.04);y.slab(oak,[0,2.735,0],[2.38,.09,.84],.04)
  for(const h of [.62,1.12,1.62,2.12])y.slab(c,[0,h,.01],[2.04,.075,.64],.02)
  // Shelves fill the way real ones do: upright runs, one leaning, a flat pile.
  let n=3
  for(let row=0;row<5;row++){
   const base=[.18,.66,1.16,1.66,2.16][row]!,tall=row===0?.4:.43;let x=-.95
   while(x<.88){
    n=(n*73+41)%997
    const w=.06+(n%5)*.013,h=tall*(.72+(n%7)*.043),d=.4+(n%3)*.04
    if(row===1&&x>.28&&x<.7){for(let k=0;k<4;k++)y.slab(spines[(n+k)%8]!,[.5,base+.035+k*.068,.04],[.36-.03*k,.062,.42],.012,[0,.1*(k%2?1:-1),0]);x=.74;continue}
    if(row===3&&x>-.35&&x<.1){
     y.lathe(gold,[[0,0],[.1,0],[.09,.03],[.025,.05],[.025,.1],[0,.1]],[-.12,base,.08],undefined,14)
     y.lathe((_a,q)=>Math.abs(q)<.02?gold:teal,Array.from({length:17},(_,i)=>{const a=-Math.PI/2+i/16*Math.PI;return [Math.cos(a)*.13,Math.sin(a)*.13] as const}),[-.12,base+.23,.08],[0,0,.4],18);x=.12;continue
    }
    const lean=n%11===0?.16:0
    y.slab(spines[n%8]!,[x+w/2+lean*.2,base+h/2,.06],[w,h,d],.014,[0,0,-lean]);
    if(n%3)y.slab(0xf0d9a0,[x+w/2+lean*.2,base+h*.72,.06+d/2],[w*.72,.03,.008],.003,[0,0,-lean])
    x+=w+.008+lean*.35
   }
  }
  // A leaning ladder with worn treads, and a trailing ivy on top.
  for(const s of [-1,1])y.tube(oak,[[.62+s*.17,.03,.39],[.62+s*.15,2.36,.36]],.026,6)
  for(let i=0;i<6;i++)y.tube(oak,[[.46,.34+i*.36,.386],[.78,.34+i*.36,.386]],.02,6)
  y.lathe(cream,[[0,0],[.1,0],[.13,.17],[.14,.19],[0,.19]],[-.72,2.78,.06],undefined,16)
  for(let i=0;i<9;i++){const a=i*2.4,r=.09+.018*i;y.put(sheet(4,4,(u,v)=>{const w=.075*Math.sin(u*Math.PI)*(v*2-1);return [w,.03*Math.sin(u*3),u*.17]}),i%3?0x6fa055:0x8dbb62,[-.72+Math.sin(a)*r*.6,3.0-.012*i,.06+Math.cos(a)*r*.6],[.5,a,0])}
 },[0,0,0],.8)
 return still
}
export const corduroy:Build=(model,c)=>{
 const deep=new T.Color(c).multiplyScalar(.8).getHex()
 piece(model,'sofa',y=>{
  for(const x of [-1.1,1.1])for(const z of [-.5,.5])y.lathe(walnut,[[0,0],[.045,0],[.07,.16],[0,.16]],[x,0,z],undefined,12)
  y.slab(deep,[0,.3,0],[2.5,.3,1.26],.09)
  for(const s of [-1,1]){ribbed(y,c,[s*.52,.54,.12],1.02,.3,1.02,11);ribbed(y,c,[s*.52,.96,-.45],1.02,.34,.72,11,[Math.PI/2-.16,0,0])
   // Rolled arms: a turned bolster over a padded side.
   y.slab(deep,[s*1.17,.47,0],[.3,.5,1.2],.1);y.lathe((_x,h)=>Math.abs(h)>.6?walnut:c,[[0,-.63],[.05,-.63],[.05,-.6],[.15,-.59],[.17,-.54],[.17,.54],[.15,.59],[.05,.6],[.05,.63],[0,.63]],[s*1.17,.74,.03],[Math.PI/2,0,0],20)}
  cushion(y,cream,[-.72,.87,-.12],[.46,.44,.17],[-.28,.2,.08]);cushion(y,teal,[.78,.86,-.13],[.42,.42,.17],[-.28,-.24,-.1])
  y.put(outward(sheet(14,10,(u,v)=>{const over=u*1.35,x=.12+v*.4;return over<.5?[x,.72+.0*over,.62-over*1.1]:over<.62?[x,.72+(over-.5)*3.4,.07-(over-.5)*1.6]:[x,1.13+(over-.62)*.34,-.16-(over-.62)*.32]}),()=>[0,1,1]),0xe9d2a6)
 },[0,0,0],.92)
 return still
}
export const pleatLamp:Build=(model,c)=>{
 piece(model,'stand',y=>{
  y.lathe(gold,[[0,0],[.3,0],[.3,.025],[.26,.05],[.06,.075],[.045,.12],[0,.12]],[0,0,.05],undefined,26)
  y.tube(gold,[[0,.08,.05],[0,1.3,.05],[0,1.72,.02],[0,1.86,.1],[0,1.8,.22],[0,1.72,.22]],.024)
  y.ring(gold,.04,.012,[0,1.2,.05],[Math.PI/2,0,0]);y.tube(cream,[[.2,1.38,.28],[.2,1.16,.28]],.008,5);y.lathe(gold,[[0,0],[.02,.01],[.016,.04],[0,.05]],[.2,1.12,.28],undefined,8)
 },[0,0,0],.4)
 const shade=piece(model,'shade',y=>{
  y.put(outward(sheet(6,120,(u,v)=>{const a=v*Math.PI*2,r=(.2+.22*u+.03*Math.sin(u*Math.PI))*(1+.035*Math.sin(a*40));return [Math.cos(a)*r,1.8-u*.42,.2+Math.sin(a)*r*.98]}),(x,_h,z)=>[x,0,z-.2]),c)
  y.ring(gold,.2,.013,[0,1.8,.2],[Math.PI/2,0,0]);y.ring(gold,.42,.013,[0,1.38,.2],[Math.PI/2,0,0])
 })
 shade.scale.set(1,1,.94)
 const lit=glows(shade,0xffa94a),light=new T.PointLight(0xffbf73,0,6.5);light.position.set(0,1.45,.3);model.add(light)
 return u=>{lit.emissiveIntensity=.1+.75*u;light.intensity=5*u;light.visible=u>.02}
}
