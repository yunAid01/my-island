import * as T from 'three'
import {group} from '../pets/toys.ts';import {setBuilds,setUses} from '../furniture-sets/index.ts'
import {outward,sheet,yard,type V} from '../boats/boat-form.ts'

type Motion=(amount:number,t:number,dt:number)=>void
type Yard=ReturnType<typeof yard>
type Build=(model:T.Group,color:number)=>Motion
const navy=0x33475c,steel=0xd5dcdc,cream=0xfff3da,oak=0xc08a52,walnut=0x7a4a30,rubber=0x3a3f47,gold=0xe9b04a,red=0xd9583f,teal=0x4d9ca3
const still:Motion=()=>{}
// Everything that stands still is one mesh; only what moves is separate.
function piece(model:T.Group,name:string,draw:(y:Yard)=>void,at:V=[0,0,0],roughness=.7){
 const g=group(model,...at),y=yard();g.name=name
 draw(y);y.launch(g,roughness)
 return g
}
const glows=(g:T.Group,color:number)=>{const m=(g.children[0] as T.Mesh).material as T.MeshStandardMaterial;m.emissive.setHex(color);m.emissiveIntensity=0;return m}
const cushion=(y:Yard,c:number,at:V,size:V,turn:V=[0,0,0])=>{
 y.slab(c,at,size,Math.min(...size)*.42,turn)
}
// Wide-wale corduroy: a rounded pad whose face rises and falls in ribs.
function ribbed(y:Yard,c:number,at:V,w:number,h:number,d:number,ribs:number,turn:V=[0,0,0]){
 const face=(s:number)=>(1-Math.abs(s)**5)
 y.put(outward(sheet(18,ribs*6,(u,v)=>{
  const a=u*Math.PI*2,x=v*2-1,k=.42,r=.5*face(x)**.3+.012*Math.abs(Math.sin(v*ribs*Math.PI))
  const cy=Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**k,cz=Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**k
  return [x*w/2,cy*h*r,cz*d*r]
 }),(x,h2,z)=>[x,h2,z]),c,at,turn)
}
const plate=(y:Yard,c:number,x:number,h:number,z:number,r:number,thick:number)=>
 y.lathe((px,_h,pz)=>{const q=Math.hypot(px,pz)/r;return q<.2?steel:q>.62&&q<.76?cream:c},[[0,-thick/2],[r*.2,-thick/2],[r*.2,-thick*.62],[r*.3,-thick*.62],[r*.34,-thick*.36],[r*.62,-thick*.36],[r*.76,-thick*.36],[r*.84,-thick/2],[r*.97,-thick/2],[r,-thick*.36],[r,thick*.36],[r*.97,thick/2],[r*.84,thick/2],[r*.76,thick*.36],[r*.62,thick*.36],[r*.34,thick*.36],[r*.3,thick*.62],[r*.2,thick*.62],[r*.2,thick/2],[0,thick/2]],[x,h,z],[0,0,Math.PI/2],26)
const benchPress:Build=(model,c)=>{
 piece(model,'frame',y=>{
  y.slab(rubber,[0,.018,0],[2.3,.036,2],.017)
  for(let i=0;i<12;i++)y.slab(0x4a515b,[-1.02+i*.185,.038,0],[.035,.006,1.9],.003)
  // Upright posts on splayed feet, a cross brace and cups for the bar.
  for(const s of [-1,1]){
   y.tube(navy,[[s*.56,.06,-.86],[s*.56,.08,-.52]],.05);y.tube(navy,[[s*.56,.06,-.86],[s*.56,1.42,-.74]],.05)
   y.slab(navy,[s*.56,1.29,-.62],[.1,.06,.2],.025);y.slab(gold,[s*.56,1.35,-.53],[.1,.12,.04],.018)
   for(const h of [.6,.8,1])y.lathe(steel,[[0,0],[.022,0],[.022,.012],[0,.012]],[s*.56,h,-.72],[Math.PI/2,0,0],8)
  }
  y.tube(navy,[[-.56,.5,-.82],[.56,.5,-.82]],.04)
  y.tube(navy,[[0,.42,-.8],[0,.42,.74]],.055);y.tube(navy,[[0,.42,.68],[0,.06,.82]],.05);y.tube(navy,[[-.34,.06,.82],[.34,.06,.82]],.05)
  cushion(y,c,[0,.56,0],[.56,.17,1.62]);y.tube(cream,[[-.27,.58,-.72],[-.27,.58,.72]],.012,5);y.tube(cream,[[.27,.58,-.72],[.27,.58,.72]],.012,5)
  cushion(y,cream,[0,.665,-.6],[.42,.07,.32])
  // A towel left over the brace and a water bottle by the foot.
  y.slab(0x9fd0cf,[.86,.13,.72],[.34,.09,.24],.04);y.lathe((_,h)=>h>.25?navy:h>.1&&h<.17?cream:0x74bfd2,[[0,0],[.07,0],[.075,.03],[.075,.1],[.075,.17],[.07,.22],[.04,.25],[.045,.26],[.045,.31],[0,.32]],[-.88,.036,.7],undefined,14)
 })
 const bar=piece(model,'barbell',y=>{
  y.tube(steel,[[-1.14,0,0],[1.14,0,0]],.024)
  for(const s of [-1,1]){plate(y,red,s*.8,0,0,.34,.085);plate(y,c===red?teal:teal,s*.9,0,0,.27,.075);plate(y,gold,s*.98,0,0,.2,.06);y.lathe(navy,[[0,-.03],[.045,-.03],[.045,.03],[0,.03]],[s*1.05,0,0],[0,0,Math.PI/2],10)}
 },[0,1.36,-.62],.42)
 return (u,t)=>{const lift=.5-.5*Math.cos(t*2.1);bar.position.y=1.36+u*(-.42+.4*lift)+.55*Math.sin(u*Math.PI);bar.position.z=-.62+u*(1.62-.04*lift)}
}
const treadmill:Build=(model,c)=>{
 piece(model,'frame',y=>{
  y.slab(navy,[0,.13,.02],[1.02,.2,2.2],.07);y.slab(rubber,[0,.225,.1],[.7,.03,1.86],.012)
  for(const s of [-1,1]){
   y.slab(c,[s*.44,.235,.05],[.17,.07,2.06],.03);y.slab(steel,[s*.44,.275,.35],[.1,.014,1.1],.006)
   y.tube(cream,[[s*.46,.24,-.82],[s*.47,.8,-.93],[s*.44,1.36,-.86]],.055)
   y.tube(navy,[[s*.44,1.12,-.92],[s*.47,1.16,-.5],[s*.47,1.05,-.2]],.038)
  }
  y.slab(c,[0,.3,-.95],[1,.2,.36],.08);y.slab(cream,[0,1.4,-.86],[1.06,.44,.13],.06,[-.32,0,0]);y.slab(navy,[0,1.42,-.795],[.62,.27,.03],.015,[-.32,0,0])
  for(const s of [-1,1])for(const h of [0,1])y.lathe([red,gold,teal,oak][(s>0?2:0)+h]!,[[0,0],[.038,0],[.036,.02],[0,.026]],[s*.42,1.35+h*.12,-.788-h*.04],[Math.PI/2-.32,0,0],12)
 })
 const screen=piece(model,'run-screen',y=>{for(let i=0;i<7;i++)y.slab(0xa9f0d2,[-.22+i*.073,-.05+(.03+.08*Math.abs(Math.sin(i*1.3)))/2,0],[.045,.05+.13*Math.abs(Math.sin(i*1.3)),.012],.005)},[0,1.41,-.773])
 screen.rotation.x=-.32;const lit=glows(screen,0x6ff0c0)
 const belt=piece(model,'belt',y=>{for(let i=0;i<6;i++)y.slab(0x59626d,[0,0,-.76+i*.3],[.6,.008,.05],.003)},[0,.244,.1])
 let way=0
 return (u,t,dt)=>{way=(way+u*dt*1.9)%.3;belt.position.z=.1+way;lit.emissiveIntensity=u*(.9+.2*Math.sin(t*6))}
}
function dumbbell(y:Yard,c:number,x:number,h:number,z:number,r:number){
 y.tube(steel,[[x,h,z-.16],[x,h,z+.16]],.022,8)
 for(const s of [-1,1])y.lathe((_x,q)=>Math.abs(q)>.0545?steel:c,[[0,-.055],[r*.55,-.055],[r*.86,-.05],[r,-.03],[r,.03],[r*.86,.05],[r*.55,.055],[0,.055]],[x,h,z+s*.2],[Math.PI/2,Math.PI/6,0],6)
}
const rack:Build=(model,c)=>{
 piece(model,'frame',y=>{
  for(const s of [-1,1]){y.tube(navy,[[s*.92,.05,.34],[s*.92,1.1,-.24]],.05);y.tube(navy,[[s*.92,.05,-.34],[s*.92,.62,-.02]],.045);y.slab(rubber,[s*.92,.03,0],[.13,.06,.8],.025)}
  for(const [h,z] of [[.36,.13],[.82,-.08]] as const){y.slab(navy,[0,h-.05,z+.15],[1.86,.05,.1],.02,[.3,0,0]);y.slab(navy,[0,h+.01,z-.13],[1.86,.05,.1],.02,[.3,0,0])}
  const paint=[red,c,teal,0x8a6bb0,0x6fae5b]
  for(let i=0;i<5;i++){dumbbell(y,paint[i]!,-.72+i*.36,.46,.13,.115+.007*i);dumbbell(y,paint[4-i]!,-.72+i*.36,.92,-.08,.09+.006*i)}
 },[0,0,0],.55)
 return still
}
const gymBall:Build=(model,c)=>{
 piece(model,'stand',y=>{y.ring(navy,.34,.05,[0,.055,0],[Math.PI/2,0,0]);for(let i=0;i<3;i++){const a=i*2.094;y.slab(gold,[Math.sin(a)*.34,.03,Math.cos(a)*.34],[.11,.06,.11],.025)}})
 const ball=piece(model,'ball',y=>{
  const turn:(readonly [number,number])[]=Array.from({length:49},(_,i)=>{const a=-Math.PI/2+i/48*Math.PI,r=.5-.012*(Math.abs(a)<1.15?Math.abs(Math.sin(a*11))**6:0);return [Math.max(0,Math.cos(a)*r),Math.sin(a)*r]})
  y.lathe(c,turn,[0,0,0],undefined,40);y.lathe(cream,[[0,0],[.035,0],[.03,.012],[0,.014]],[0,.496,0],undefined,12)
 },[0,.57,0],.38)
 return (u,t)=>{const hop=Math.abs(Math.sin(t*4.2)),land=1-Math.min(1,hop*4);ball.position.y=.57+u*.34*hop;ball.scale.set(1+u*.05*land,1-u*.09*land,1+u*.05*land)}
}
const spines=[0xb5523f,0x3f7d74,0xd9a441,0x4d6f9c,0x8c5a86,0xe4d3ad,0x6d8b4f,0xc9764a]
const bookcase:Build=(model,c)=>{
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
const corduroy:Build=(model,c)=>{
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
const pleatLamp:Build=(model,c)=>{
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
// Steam rises, widens and thins; five soft sheets are enough for a whole tub.
let mist:T.Texture|undefined
function steam(model:T.Group,name:string,count:number,at:V,wide:number,high:number){
 if(!mist){
  const n=32,data=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++){const d=Math.hypot(i%n-15.5,Math.floor(i/n)-15.5)/16;data.set([255,255,255,Math.round(150*Math.max(0,1-d*d)**2)],i*4)}
  mist=new T.DataTexture(data,n,n);mist.magFilter=T.LinearFilter;mist.needsUpdate=true
 }
 const g=group(model,...at);g.name=name
 for(let i=0;i<count;i++)g.add(new T.Sprite(new T.SpriteMaterial({map:mist,transparent:true,depthWrite:false,opacity:0})))
 return (u:number,t:number)=>{g.visible=u>.01;if(!g.visible){for(const o of g.children)o.scale.setScalar(.001);return}g.children.forEach((o,i)=>{const p=(t*.23+i/count)%1;o.position.set(Math.sin(i*2.4+t*.4)*wide*(.5+.5*p),p*high,Math.cos(i*3.7)*wide*.7);o.scale.setScalar(wide*(.5+p));((o as T.Sprite).material).opacity=u*.55*Math.sin(p*Math.PI)})}
}
const tiles=(y:Yard,c:number,at:V,across:number,up:number,size:number,face:'z'|'x'|'y')=>{
 const pale=new T.Color(c).lerp(new T.Color(0xffffff),.34).getHex(),deep=new T.Color(c).multiplyScalar(.86).getHex()
 for(let i=0;i<across;i++)for(let j=0;j<up;j++){
  const a=(i-(across-1)/2)*size,b=(j-(up-1)/2)*size,k=(i*7+j*13+i*j)%9
  const p:V=face==='z'?[at[0]+a,at[1]+b,at[2]]:face==='x'?[at[0],at[1]+b,at[2]+a]:[at[0]+a,at[1],at[2]+b],s=size-.018
  y.slab(k===0?deep:k<4?pale:c,p,face==='z'?[s,s,.03]:face==='x'?[.03,s,s]:[s,.03,s],.011)
 }
}
const bath:Build=(model,c)=>{
 piece(model,'tub',y=>{
  const w=2.72,d=2.16,h=.72
  y.slab(0xe9e2d2,[0,.1,0],[w-.1,.2,d-.1],.03)
  for(const s of [-1,1]){y.slab(0xe9e2d2,[0,h/2,s*(d/2-.11)],[w-.06,h-.05,.17],.03);y.slab(0xe9e2d2,[s*(w/2-.11),h/2,0],[.17,h-.05,d-.06],.03)}
  tiles(y,c,[0,.35,d/2-.018],15,4,.178,'z');for(const s of [-1,1])tiles(y,c,[s*(w/2-.018),.35,0],12,4,.178,'x')
  // Cypress rim, mitred at the corners and softened by years of elbows.
  for(const s of [-1,1]){y.slab(0xd9a869,[0,h+.02,s*(d/2-.12)],[w+.04,.1,.3],.045);y.slab(0xd9a869,[s*(w/2-.12),h+.021,0],[.3,.1,d-.3],.045)}
  y.slab(0xcf9a5b,[0,.24,.0],[w-.5,.06,d-.5],.02);y.slab(0xcf9a5b,[0,.36,-.72],[w-.52,.2,.34],.05)
  y.tube(0xa9713f,[[-.9,.8,-1.0],[-.9,1.12,-1.0],[-.9,1.13,-.72]],.055);y.lathe(0xa9713f,[[0,0],[.06,0],[.06,.05],[0,.05]],[-.9,1.17,-1],undefined,10)
  y.lathe((_,q)=>q>.09&&q<.12?0x8a5a37:0xe0b377,[[0,0],[.13,0],[.15,.09],[.153,.12],[.165,.2],[.145,.2],[.13,.03],[0,.03]],[.98,.77,.94],undefined,20)
  y.slab(cream,[.5,.8,.95],[.3,.07,.2],.03);y.slab(c,[.5,.838,.95],[.31,.012,.05],.005)
 })
 const water=new T.Mesh(new T.PlaneGeometry(2.3,1.74,24,18).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x9fe3df,roughness:.16,transparent:true,opacity:.78}))
 water.position.y=.6;water.name='bath-water';model.add(water)
 const duck=piece(model,'duck',y=>{
  y.lathe(0xffcf3f,[[0,0],[.08,.01],[.115,.05],[.1,.1],[.05,.13],[0,.13]],[0,-.03,0],undefined,18);y.lathe(0xffcf3f,[[0,-.065],[.045,-.05],[.065,0],[.045,.05],[0,.065]],[0,.15,.05],undefined,16)
  y.slab(0xee8137,[0,.145,.125],[.05,.022,.05],.01);for(const s of [-1,1])y.lathe(0x3a2f2c,[[0,0],[.01,0],[.008,.007],[0,.009]],[s*.033,.17,.1],[Math.PI/2,0,s*.5],8)
 },[.55,.6,.2],.45)
 const fog=steam(model,'steam',9,[0,.62,0],.85,1.25),p=water.geometry.getAttribute('position')
 return (u,t)=>{for(let i=0;i<p.count;i++)p.setY(i,.013*Math.sin(p.getX(i)*4+t*1.6)+.01*Math.sin(p.getZ(i)*5-t*1.3));p.needsUpdate=true;duck.position.set(.55+.12*Math.sin(t*.3),.6+.012*Math.sin(t*1.7),.2+.1*Math.cos(t*.23));duck.rotation.y=t*.12;fog(.35+.65*u,t)}
}
const washStand:Build=(model,c)=>{
 piece(model,'stand',y=>{
  y.slab(0xe9e2d2,[0,.78,-.54],[1.68,1.56,.1],.03);tiles(y,c,[0,.71,-.48],9,8,.18,'z');y.slab(0xd9a869,[0,1.6,-.52],[1.76,.08,.17],.035)
  y.slab(steel,[0,1.08,-.45],[.66,.74,.03],.012);y.slab(0xcdeaf0,[0,1.08,-.432],[.58,.66,.012],.005);y.slab(0xffffff,[-.12,1.2,-.424],[.045,.36,.004],.002,[0,0,-.5])
  y.slab(0xd9a869,[0,.62,-.36],[1.2,.06,.22],.025)
  for(const [x,color,h] of [[-.48,red,.2],[-.36,cream,.24],[.46,0x7ab08a,.22]] as const)y.lathe((_,q)=>q>h*.74?navy:color,[[0,0],[.045,0],[.05,.02],[.05,h*.66],[.02,h*.74],[.02,h*.8],[.035,h*.82],[.03,h],[0,h]],[x,.65,-.36],undefined,12)
  y.tube(steel,[[.0,.5,-.45],[0,.5,-.3],[0,.42,-.26]],.03);for(const s of [-1,1])y.lathe(s<0?red:0x4d8fc0,[[0,0],[.04,0],[.035,.03],[0,.035]],[s*.12,.5,-.44],[Math.PI/2,0,0],10)
  // Low cypress stool and a hooped basin.
  y.slab(0xe0b377,[.42,.3,.24],[.52,.06,.36],.025);for(const s of [-1,1])y.slab(0xcf9a5b,[.42+s*.18,.14,.24],[.06,.28,.32],.02);y.slab(0xcf9a5b,[.42,.13,.24],[.34,.05,.05],.015)
  y.lathe((_,q)=>q>.06&&q<.085||q>.15&&q<.175?0x8a5a37:0xe0b377,[[0,0],[.2,0],[.215,.06],[.219,.085],[.23,.15],[.234,.175],[.24,.21],[.215,.21],[.19,.03],[0,.03]],[-.32,0,.1],undefined,24)
 })
 const pour=piece(model,'wash-water',y=>y.lathe(0xa7e3ea,[[0,-1],[.026,-1],[.017,-.5],[.019,0],[0,0]],[0,0,0],undefined,10),[0,.41,-.26],.2)
 return (u,t)=>{pour.visible=u>.02;pour.scale.set(1+.1*Math.sin(t*21),Math.max(.01,u*.39),1)}
}
const towelShelf:Build=(model,c)=>{
 piece(model,'shelf',y=>{
  for(const x of [-.72,.72])for(const z of [-.27,.27])y.slab(c,[x,.76,z],[.07,1.52,.07],.02)
  for(const h of [.2,.72,1.24]){y.slab(c,[0,h,0],[1.5,.06,.62],.02);for(let i=0;i<4;i++)y.slab(0xe0b377,[0,h+.034,-.22+i*.147],[1.38,.014,.1],.006)}
  for(let i=0;i<3;i++){
   const x=-.46+i*.46
   for(let k=0;k<4;k++)y.ring(k%2?0xd8a55f:0xc58f4b,.155+.006*k,.028,[x,.79+k*.048,0],[Math.PI/2,0,0])
   for(const a of [.4,2.5,4.6])y.lathe((_x,q)=>q>.24?cream:[0xf4b7a4,cream,0x9fd0cf][(i+Math.round(a))%3]!,[[0,0],[.066,0],[.07,.02],[.07,.24],[.05,.26],[0,.262]],[x+Math.cos(a)*.068,.8,Math.sin(a)*.068],undefined,14)
  }
  for(let i=0;i<3;i++)for(let k=0;k<3-(i===1?1:0);k++)y.slab([0x9fd0cf,cream,0xf4b7a4][(i+k)%3]!,[-.46+i*.46,.3+k*.095,0],[.38,.085,.42],.038)
  y.lathe(0x7ab08a,[[0,0],[.09,0],[.12,.15],[0,.15]],[.48,1.27,0],undefined,14);for(let i=0;i<8;i++)y.put(sheet(4,2,(u,v)=>[(v-.5)*.05*(1-u),u*.3-.12*u*u,u*.2]),0x5f9a52,[.48,1.4,0],[0,i*.785,0])
  for(const x of [-.5,-.3])y.lathe((_,h)=>h>.2?gold:0xf0e2c0,[[0,0],[.07,0],[.08,.03],[.08,.16],[.04,.2],[.04,.24],[0,.25]],[x,1.27,.02],undefined,14)
 },[0,0,0],.85)
 return still
}
const retroFridge:Build=(model,c)=>{
 const deep=new T.Color(c).multiplyScalar(.84).getHex()
 piece(model,'body',y=>{
  for(const s of [-1,1])y.lathe(steel,[[0,0],[.05,0],[.05,.1],[0,.1]],[s*.5,0,.34],undefined,10)
  for(const s of [-1,1])y.slab(c,[s*.6,1.14,-.06],[.13,2.1,1.02],.06);y.slab(c,[0,2.13,-.06],[1.33,.17,1.02],.08);y.slab(c,[0,.17,-.06],[1.33,.17,1.02],.07);y.slab(cream,[0,1.14,-.52],[1.2,2,.07],.02)
  y.slab(c,[0,1.52,-.06],[1.2,.07,.96],.02);for(const h of [.62,1.02])y.slab(0xe6f2f2,[0,h,-.08],[1.1,.03,.8],.012)
  for(let i=0;i<3;i++){y.lathe((_,h)=>h>.24?red:h>.07&&h<.16?0xffe6b0:0xf6f3ea,[[0,0],[.07,0],[.075,.02],[.075,.07],[.075,.16],[.04,.22],[.035,.24],[.04,.245],[.04,.28],[0,.285]],[-.36+i*.19,1.035,.02],undefined,12)}
  y.slab(0xf3d27a,[.3,1.09,-.02],[.3,.11,.24],.02);for(let i=0;i<4;i++)y.lathe([red,0x7fae4d,gold,red][i]!,[[0,-.075],[.05,-.055],[.078,0],[.055,.055],[.015,.062],[0,.05]],[-.33+i*.2,.71,.05],undefined,14)
  y.slab(0x8fc3cf,[0,.36,-.06],[1.06,.24,.74],.04)
  y.slab(c,[0,1.84,.5],[1.3,.6,.13],.06);y.slab(cream,[0,1.84,.565],[1.12,.05,.015],.006);y.tube(steel,[[.44,1.72,.57],[.44,1.7,.62],[.44,1.6,.62]],.026);y.slab(gold,[-.38,1.98,.57],[.34,.07,.014],.006)
 },[0,0,0],.36)
 const door=piece(model,'retro-door',y=>{
  y.slab(c,[.645,0,0],[1.29,1.26,.13],.06);y.slab(cream,[.645,.32,.066],[1.12,.05,.015],.006);y.slab(deep,[.645,-.5,.066],[1.12,.05,.012],.005)
  y.tube(steel,[[1.09,.5,.07],[1.09,.47,.13],[1.09,.12,.13],[1.09,.09,.07]],.026)
  y.slab(cream,[.645,-.2,-.09],[1.0,.16,.1],.03);y.slab(0xfff7e0,[.5,.05,.075],[.26,.2,.012],.004,[0,0,.08]);y.lathe(red,[[0,0],[.022,0],[.018,.016],[0,.02]],[.5,.13,.08],[Math.PI/2,0,0],10)
 },[-.645,.87,.5],.36)
 const lamp=piece(model,'fridge-light',y=>y.slab(0xfff3cf,[0,0,0],[.7,.03,.1],.012),[0,1.47,.2]),lit=glows(lamp,0xffe9b0)
 return u=>{door.rotation.y=-1.7*u;lit.emissiveIntensity=1.6*u}
}
const oven:Build=(model,c)=>{
 piece(model,'range',y=>{
  y.slab(navy,[0,.05,-.02],[1.3,.1,.94],.03);y.slab(c,[0,.5,-.04],[1.42,.84,1.02],.07);y.slab(cream,[0,.955,-.02],[1.46,.08,1.1],.035)
  y.slab(c,[0,1.2,-.5],[1.42,.46,.12],.05);y.slab(cream,[0,1.22,-.435],[.42,.26,.02],.01)
  for(let i=0;i<4;i++)y.lathe(i%2?cream:gold,[[0,0],[.055,0],[.05,.045],[0,.05]],[[-.55,-.36,.36,.55][i]!,.84,.47],[Math.PI/2,0,0],14)
  for(const x of [-.36,.36]){y.lathe(navy,[[0,0],[.25,0],[.25,.025],[0,.03]],[x,.99,-.06],undefined,24);for(let i=0;i<4;i++)y.slab(rubber,[x,1.035,-.06],[.44,.03,.03],.012,[0,i*Math.PI/4,0])}
  y.slab(cream,[0,.44,.49],[1.16,.58,.05],.025);y.slab(navy,[0,.41,.518],[.86,.36,.02],.01);y.tube(steel,[[-.46,.685,.52],[-.46,.685,.565],[.46,.685,.565],[.46,.685,.52]],.022)
  // Round-bellied kettle with a wooden grip.
  y.lathe((_,h)=>h<.05?navy:teal,[[0,0],[.17,0],[.2,.05],[.2,.12],[.15,.2],[.08,.235],[.075,.25],[0,.265]],[.36,1.05,-.06],undefined,24);y.tube(teal,[[.53,1.13,-.06],[.64,1.21,-.06],[.67,1.28,-.06]],.03);y.tube(steel,[[.21,1.24,-.06],[.24,1.42,-.06],[.48,1.42,-.06],[.51,1.24,-.06]],.014,6);y.tube(oak,[[.28,1.43,-.06],[.44,1.43,-.06]],.028)
  y.lathe((_,h)=>h>.16?steel:red,[[0,0],[.18,0],[.2,.03],[.2,.16],[.21,.17],[.1,.215],[0,.22]],[-.36,1.05,-.06],undefined,24);y.lathe(navy,[[0,0],[.03,0],[.035,.03],[0,.045]],[-.36,1.265,-.06],undefined,10);for(const s of [-1,1])y.slab(navy,[-.36+s*.22,1.16,-.06],[.08,.03,.1],.013)
 },[0,0,0],.4)
 const window=piece(model,'oven-window',y=>{y.slab(0xb85a26,[0,0,0],[.78,.29,.012],.005);y.slab(0xe8b06a,[0,-.05,.008],[.36,.1,.008],.003)},[0,.41,.531]),lit=glows(window,0xff8a2c),fog=steam(model,'steam',4,[.67,1.3,-.06],.17,.6)
 return (u,t)=>{lit.emissiveIntensity=u*(.95+.12*Math.sin(t*9));fog(u,t)}
}
const bar:Build=(model,c)=>{
 const pale=new T.Color(c).lerp(new T.Color(0xfff0d0),.62).getHex()
 piece(model,'counter',y=>{
  y.slab(walnut,[0,.06,-.02],[2.4,.12,.66],.03);y.slab(pale,[0,.55,-.03],[2.5,.88,.74],.05)
  for(let i=0;i<9;i++)y.lathe(i%2?c:pale,[[0,-.4],[.115,-.4],[.125,-.37],[.125,.37],[.115,.4],[0,.4]],[-1.1+i*.275,.55,.3],undefined,14)
  y.slab(oak,[0,1.03,0],[2.66,.1,.98],.045);y.slab(0xd8a567,[0,1.083,0],[2.5,.012,.84],.005);y.tube(gold,[[-1.16,.22,.44],[1.16,.22,.44]],.026)
  for(const x of [-.9,0,.9])y.tube(gold,[[x,.22,.44],[x,.22,.36]],.02)
  // Candy jars, a soda siphon and a slice of cake under glass.
  for(const [x,color] of [[-1.05,red],[-.78,0x7fae4d]] as const){y.lathe((_,h)=>h>.25?gold:h<.19?color:0xe6f3f3,[[0,0],[.1,0],[.115,.03],[.115,.19],[.09,.25],[.095,.255],[.095,.29],[.02,.31],[.02,.34],[0,.345]],[x,1.09,-.18],undefined,18)}
  y.lathe((_,h)=>h>.3?steel:0x7fc3cf,[[0,0],[.075,0],[.085,.03],[.085,.2],[.04,.3],[.045,.31],[.045,.37],[0,.38]],[-.48,1.09,-.2],undefined,16);y.tube(steel,[[-.48,1.44,-.2],[-.4,1.47,-.2],[-.37,1.41,-.2]],.014,6)
  y.lathe(cream,[[0,0],[.1,0],[.03,.02],[.03,.09],[.21,.11],[.21,.13],[0,.13]],[.72,1.09,-.12],undefined,26);y.lathe((_,h)=>h<.05?0xc9824a:h<.075?cream:h<.12?0xc9824a:0xfff1e4,[[0,0],[.15,0],[.15,.05],[.15,.075],[.15,.12],[.15,.15],[.13,.17],[0,.17]],[.72,1.22,-.12],undefined,24)
  for(let i=0;i<6;i++){const a=i*1.047;y.lathe(red,[[0,0],[.024,.012],[.02,.035],[0,.05]],[.72+Math.cos(a)*.1,1.385,-.12+Math.sin(a)*.1],undefined,8)}
  y.slab(cream,[.16,1.17,.02],[.3,.18,.02],.008,[-.25,0,0]);for(let i=0;i<3;i++)y.slab(navy,[.14,1.21-i*.04,.031+i*.01],[.18-.03*i,.012,.004],.002,[-.25,0,0])
 },[0,0,0],.6)
 return still
}
const barStool:Build=(model,c)=>{
 piece(model,'post',y=>{y.lathe(steel,[[0,0],[.3,0],[.3,.02],[.24,.05],[.06,.075],[.045,.12],[.04,.68],[.09,.72],[0,.72]],[0,0,0],undefined,26);y.ring(steel,.23,.02,[0,.3,0],[Math.PI/2,0,0]);for(let i=0;i<3;i++){const a=i*2.094;y.tube(steel,[[0,.3,0],[Math.sin(a)*.23,.3,Math.cos(a)*.23]],.014,6)}},[0,0,0],.32)
 const top=piece(model,'stool-top',y=>{
  y.lathe((_,h)=>h<.055?steel:c,[[0,0],[.33,0],[.35,.02],[.35,.055],[.385,.075],[.395,.12],[.36,.165],[.2,.185],[0,.19]],[0,0,0],undefined,30)
  y.lathe(cream,[[0,0],[.022,0],[.016,.012],[0,.014]],[0,.188,0],undefined,10);y.slab(c,[0,.32,-.34],[.52,.24,.1],.045,[-.12,0,0]);for(const s of [-1,1])y.tube(steel,[[s*.16,.03,-.28],[s*.17,.12,-.4],[s*.17,.3,-.36]],.018,6)
 },[0,.7,0],.45)
 return (u,t)=>{top.rotation.y=u*Math.sin(t*1.4)*.12}
}
const booth:Build=(model,c)=>{
 const pale=new T.Color(c).lerp(new T.Color(0xfff0d0),.7).getHex(),deep=new T.Color(c).multiplyScalar(.82).getHex()
 piece(model,'booth',y=>{
  y.slab(walnut,[0,.08,-.66],[2.5,.16,.74],.03);y.slab(pale,[0,.28,-.64],[2.6,.28,.82],.05);y.slab(pale,[0,.84,-1.02],[2.64,1.3,.13],.05);y.slab(oak,[0,1.5,-1.02],[2.7,.08,.19],.035)
  cushion(y,c,[0,.5,-.6],[2.56,.2,.86])
  for(let i=0;i<8;i++)y.lathe(i%2?deep:c,[[0,-.4],[.09,-.4],[.14,-.34],[.155,-.2],[.155,.2],[.14,.34],[.09,.4],[0,.4]],[-1.11+i*.317,1.02,-.9],undefined,14)
  for(const s of [-1,1]){y.lathe(gold,[[0,0],[.1,0],[.1,.02],[0,.02]],[s*1.05,1.54,-1.02],undefined,14)}
  // Pedestal table with a steel edge, coffee, and a sundae for two.
  y.lathe(steel,[[0,0],[.34,0],[.34,.025],[.27,.05],[.07,.08],[.055,.14],[.055,.78],[.16,.82],[0,.82]],[0,0,.52],undefined,26)
  y.slab(cream,[0,.865,.52],[1.7,.07,.86],.03);y.slab(steel,[0,.862,.52],[1.73,.045,.89],.022)
  for(const s of [-1,1]){y.lathe(cream,[[0,0],[.12,.004],[.15,.025],[0,.02]],[s*.52,.905,.6],undefined,22);y.lathe((_,h)=>h>.1?0x6d4128:s<0?teal:red,[[0,0],[.05,0],[.075,.04],[.08,.12],[.072,.12],[.07,.105],[0,.105]],[s*.52,.92,.6],undefined,18);y.ring(s<0?teal:red,.032,.011,[s*.52+.095,.985,.6])}
  y.lathe((_,h)=>h<.13?0xe6f3f3:h<.2?0xf4b7a4:cream,[[0,0],[.075,0],[.02,.02],[.02,.09],[.06,.13],[.1,.2],[.085,.26],[.05,.31],[0,.33]],[0,.9,.46],undefined,20);y.lathe(red,[[0,0],[.03,.015],[.028,.045],[0,.055]],[0,1.225,.46],undefined,12);y.tube(oak,[[.05,1.12,.46],[.13,1.33,.44]],.013,6)
  y.slab(steel,[.74,.96,.3],[.14,.13,.1],.03);y.slab(0xfffdf6,[.74,1.03,.3],[.09,.06,.05],.01)
 },[0,0,0],.62)
 return still
}
const stove:Build=(model,c)=>{
 piece(model,'heater',y=>{
  y.lathe((_,h)=>h<.09?navy:h<.16?gold:cream,[[0,0],[.44,0],[.46,.03],[.46,.09],[.43,.12],[.43,.16],[.4,.18],[.38,.3],[0,.31]],[0,0,0],undefined,32)
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2;y.tube(steel,[[Math.cos(a)*.36,.29,Math.sin(a)*.36],[Math.cos(a)*.38,.56,Math.sin(a)*.38],[Math.cos(a)*.36,.84,Math.sin(a)*.36]],.011,5)}
  for(const h of [.42,.7])y.ring(steel,.378,.012,[0,h,0],[Math.PI/2,0,0])
  y.lathe(c,[[0,0],[.38,0],[.42,.03],[.42,.09],[.36,.13],[.3,.14],[0,.14]],[0,.83,0],undefined,32);y.tube(steel,[[-.42,.86,0],[-.5,.72,0],[-.42,.56,0]],.015,6);y.tube(steel,[[.42,.86,0],[.5,.72,0],[.42,.56,0]],.015,6)
  y.lathe(navy,[[0,0],[.055,0],[.05,.04],[0,.045]],[0,.12,.42],[Math.PI/2,0,0],14)
  y.lathe(gold,[[0,0],[.2,0],[.23,.05],[.22,.13],[.13,.22],[.08,.235],[.075,.25],[0,.265]],[0,.97,0],undefined,26);y.tube(gold,[[.19,1.05,0],[.31,1.15,0],[.35,1.23,0]],.028);y.tube(walnut,[[-.14,1.18,0],[-.1,1.38,0],[.1,1.38,0],[.14,1.18,0]],.02)
 },[0,0,0],.45)
 const fire=piece(model,'stove-fire',y=>{y.lathe(0xf0a35c,[[0,0],[.25,0],[.29,.1],[.29,.4],[.25,.5],[0,.5]],[0,.31,0],undefined,24);for(let i=0;i<5;i++)y.ring(0xc4632f,.292,.012,[0,.4+i*.08,0],[Math.PI/2,0,0])}),lit=glows(fire,0xff6a1f),fog=steam(model,'steam',4,[.35,1.26,0],.16,.6)
 const light=new T.PointLight(0xff9a4a,0,5);light.position.set(0,.6,.6);model.add(light)
 return (u,t)=>{lit.emissiveIntensity=u*(1+.12*Math.sin(t*8.3)+.07*Math.sin(t*13));light.intensity=3.2*u*(1+.08*Math.sin(t*8.3));light.visible=u>.02;fog(u,t)}
}
export const themeBuilds=[benchPress,treadmill,rack,gymBall,bookcase,corduroy,pleatLamp,bath,washStand,towelShelf,retroFridge,oven,bar,barStool,booth,stove,...setBuilds] as const
// How each one is used: a seat (metres above the floor and forward of centre)
// or a switch with its two labels.
export type ThemeUse={label:string,seat?:{y:number,forward:number,back?:boolean,pose?:'run'|'soak'|'lift'},off?:string,say:string}
export const themeUses:readonly ThemeUse[]=[
 {label:'벤치에 앉아 운동하기',seat:{y:.655,forward:.52,pose:'lift'},say:'하나, 둘! 오늘은 가볍게 열 번만.'},
 {label:'러닝머신 달리기',seat:{y:.26,forward:.12,back:true,pose:'run'},say:'제자리인데도 바람이 부는 기분이야.'},
 {label:'덤벨 고르기',off:'덤벨 내려놓기',say:'알록달록해서 다 들어 보고 싶어.'},
 {label:'짐볼 튕기기',off:'짐볼 멈추기',say:'통, 통, 통! 생각보다 높이 튀네.'},
 {label:'책 구경하기',off:'책 꽂아 두기',say:'맨 위 칸에는 섬 지도책이 있어.'},
 {label:'골덴 소파에 앉기',seat:{y:.7,forward:.2},say:'도톰한 골덴이 폭신하고 따뜻해.'},
 {label:'스탠드 켜기',off:'스탠드 끄기',say:'주름갓 사이로 노란 불빛이 번져.'},
 {label:'온천탕에 들어가기',seat:{y:.2,forward:-.3,pose:'soak'},say:'하아… 어깨까지 스르르 풀린다.'},
 {label:'물 틀기',off:'물 잠그기',say:'따뜻한 물이 졸졸 나와.'},
 {label:'수건 고르기',off:'수건 접어 두기',say:'햇볕에 말린 냄새가 나.'},
 {label:'냉장고 열기',off:'냉장고 닫기',say:'시원한 우유랑 사과가 있어.'},
 {label:'오븐 켜기',off:'오븐 끄기',say:'빵 굽는 냄새가 솔솔.'},
 {label:'간식 구경하기',off:'그만 보기',say:'딸기 케이크가 나를 보고 있어.'},
 {label:'바 스툴에 앉기',seat:{y:.89,forward:.05},say:'빙글, 한 바퀴 돌고 싶은 의자야.'},
 {label:'부스석에 앉기',seat:{y:.61,forward:-.5},say:'구석 자리는 언제나 인기 만점.'},
 {label:'난로 켜기',off:'난로 끄기',say:'주전자가 보글보글, 방이 훈훈해져.'},...setUses
]
