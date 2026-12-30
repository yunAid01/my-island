import * as T from 'three'
import {group} from '../../pets/toys.ts'
import {sheet,type V} from '../../boats/boat-form.ts'
import {type Yard,type Build,navy,steel,cream,gold,red,still,piece} from './parts.ts'

// Steam rises, widens and thins; five soft sheets are enough for a whole tub.
let mist:T.Texture|undefined
export function steam(model:T.Group,name:string,count:number,at:V,wide:number,high:number){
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
export const bath:Build=(model,c)=>{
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
export const washStand:Build=(model,c)=>{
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
export const towelShelf:Build=(model,c)=>{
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
