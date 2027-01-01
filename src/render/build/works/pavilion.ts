import * as T from 'three'
import {railJoiner,turned,panes} from '../../island-rail/parts.ts'
import {hallShape} from '../../../world/build/works-more.ts'

const stone=0xd9d0bf,wood=0x9c5f3f,floorTone=0xd6a56b,jade=0x4f9c88,red=0xc4553f,tileTone=0x5d6c79,dark=0x4b5864,cream=0xfff3dc,gold=0xf0b94a
const {floor,half,post,eave}=hallShape,reach=2.62,peak=2.05
// The roof: steep at the top, easing out, with corners that lift like a bird's wing.
const lift=(along:number,out:number)=>.42*Math.abs(along)**3*out**2
const roofY=(out:number)=>eave+peak*(1-out)**1.55
export function pavilionModel(){
 const k=railJoiner(1281),root=new T.Group(),glow=panes(),corners=[[-1,-1],[1,-1],[1,1],[-1,1]] as const
 k.box(stone,0,-.18,0,half*2-.3,.66,half*2-.3);for(const [x,z] of corners){k.box(0xc7bca8,x*post,.14,z*post,.52,.3,.52);k.pole(wood,x*post,(floor+eave)/2+.02,z*post,.115,eave-.1)}
 // Boards between two frames, and a low rail left open on three sides to sit on.
 k.box(0xb47c4e,0,floor-.11,0,half*2,.16,half*2);for(let i=0;i<13;i++)k.box(i%2?floorTone:0xdfb27a,0,floor-.02,-half+.15+i*(half*2-.3)/12,half*2-.06,.05,.29,undefined,.05)
 k.box(0xc7bca8,-1.0,.12,half+.1,1.0,.24,.4);k.box(0xc7bca8,1.0,.12,half+.1,1.0,.24,.4)
 for(const y of [.24,.5])k.box(wood,0,floor+y,-post,post*2,.07,.07);for(let i=0;i<9;i++)k.box(wood,-1.4+i*.35,floor+.25,-post,.05,.5,.05)
 // Painted beams in red and jade with a gold mark at each joint.
 for(let i=0;i<4;i++)k.within(0,0,0,{ry:i*Math.PI/2},()=>{
  k.box(red,0,eave-.3,post,post*2+.5,.17,.17);k.box(jade,0,eave-.1,post,post*2+.7,.2,.2)
  for(let j=-4;j<=4;j++)k.box(j%2?cream:gold,j*.36,eave-.1,post+.105,.16,.1,.02)
  for(const s of [-1,1]){k.tube(wood,.045,[[s*post,eave-.95,post],[s*(post-.3),eave-.55,post],[s*(post-.62),eave-.36,post]],5);k.box(gold,s*post,eave-.3,post+.1,.16,.16,.05)}
  // Round rafters reach out under the tiles.
  for(let j=-5;j<=5;j++){const u=j*.33,a=u/reach;k.pole(0xb87850,u,eave+.02+lift(a,.86)*.9,post+.42,.05,1.25,{rx:Math.PI/2+.17});k.pole(jade,u,eave-.085+lift(a,1)*.95,post+1.04,.052,.02,{rx:Math.PI/2+.17})}
 })
 k.box(0xe7cfa4,0,eave+.02,0,post*2,.06,post*2)
 for(let i=0;i<4;i++)k.within(0,0,0,{ry:i*Math.PI/2},()=>side(k))
 // Ridges down the four corners, ending in a small curl, and the finial.
 for(const [x,z] of corners){const p=(o:number)=>[x*o*reach,roofY(o)+lift(1,o)+.07,z*o*reach] as const;k.tube(dark,.085,[p(.03),p(.25),p(.5),p(.75),p(.97)],7);const [a,b,c]=p(1);k.ball(cream,a,b+.03,c,.1)}
 turned(k,dark,0,eave+peak,0,[[.3,-.12],[.26,.06],[.12,.12],[.17,.25],[.12,.38],[.05,.46],[0,.6]],14);k.ball(gold,0,eave+peak+.6,0,.085)
 // Four paper lanterns at the eaves and a low tea tray on the floor.
 for(const [x,z] of corners){const a=x*(post+.42),b=z*(post+.42),y=eave-.32;k.pole(dark,a,y+.3,b,.012,.5);turned(k,red,a,y,b,[[0,-.2],[.09,-.2],[.09,-.15]],10);turned(k,red,a,y,b,[[.09,.15],[.09,.2],[0,.2]],10);k.pole(gold,a,y-.3,b,.018,.2);const g=new T.SphereGeometry(.17,10,8);g.scale(1,.95,1);glow.add(g,a,y,b)}
 k.box(wood,0,floor+.17,-.35,.9,.05,.56);for(const s of [-1,1])k.box(wood,s*.36,floor+.08,-.35,.07,.16,.46);turned(k,0xf7f0e2,-.1,floor+.2,-.38,[[0,0],[.1,.02],[.12,.1],[.06,.17],[0,.17]],12);for(const x of [.16,.3])turned(k,0xbfd8c6,x,floor+.2,-.28,[[0,0],[.045,0],[.055,.07],[.045,.02],[0,.02]],9)
 for(const s of [-1,1]){k.box(s<0?0x6fa0b8:0xe59aa2,s*.95,floor+.05,-.5,.52,.09,.52);k.box(cream,s*.95,floor+.1,-.5,.3,.02,.3)}
 root.add(k.bake('isle-work-pavilion',true));glow.light(root,0xffd28a,.25,1.5);return root
}
// One face of the roof, tiled in ribs that run down to the eaves.
function side(k:ReturnType<typeof railJoiner>){
 const ribs=15,cols=ribs*4,rows=9,pos:number[]=[],rgb:number[]=[],idx:number[]=[],a=new T.Color(tileTone),b=new T.Color(dark),c=new T.Color()
 for(const under of [false,true]){
  const first=pos.length/3
  for(let j=0;j<=rows;j++){const o=.02+.98*j/rows;for(let i=0;i<=cols;i++){
   const s=i/cols*2-1,rib=.5+.5*Math.cos(i/4*Math.PI*2),w=s*reach
   // Ribs stay parallel; the corner ridge cuts them off.
   const x=Math.max(-o*reach,Math.min(o*reach,w)),y=roofY(o)+lift(x/reach,o)+(under?-.1:.055*rib)
   pos.push(x,y,o*reach);if(under)c.setHex(0xb98d63);else c.lerpColors(b,a,.35+.65*rib).multiplyScalar(.94+.1*(j%2));rgb.push(c.r,c.g,c.b)
  }}
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const p=first+j*(cols+1)+i,q=p+cols+1;idx.push(...under?[p,p+1,q,q,p+1,q+1]:[p,q,p+1,q,q+1,p+1])}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();k.paintOwn(g,rgb);g.dispose()
 // Round end tiles and a pale board close the edge.
 for(let i=0;i<=ribs;i++){const s=i/ribs*2-1,y=eave+lift(s,1);k.pole(cream,s*reach*.985,y+.0,reach+.01,.062,.05,{rx:Math.PI/2});if(i<ribs){const m=(i+.5)/ribs*2-1;k.box(0xa8704a,m*reach,eave+lift(m,1)-.06,reach-.02,reach*2/ribs+.02,.1,.05,{rz:Math.atan(3*.42*m*Math.abs(m)/reach)})}}
}
