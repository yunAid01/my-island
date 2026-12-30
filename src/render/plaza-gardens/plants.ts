import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'

// Leaves and plants shared by the glasshouse, its rooms and the insect house.
// One bending blade makes palms, ferns, banana leaves and lilies alike.
export const greens=[0x3f9a58,0x57b35a,0x2f8266,0x7cc35a] as const
export function lathe(k:Joiner,c:number,x:number,y:number,z:number,rows:readonly (readonly [number,number])[],n=18){
 const g=new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),n);k.put(g,c,x,y,z,undefined,.03);g.dispose()
}
// Grows along +z from the origin, rises by `lift` and falls by `droop`.
export function leaf(k:Joiner,c:number,long:number,wide:number,lift=.2,droop=.5,ragged=0){
 const n=7,xyz:number[]=[],faces:number[]=[]
 for(const side of [0,1])for(let i=0;i<=n;i++){
  const t=i/n,w=wide*Math.sin(Math.PI*Math.min(1,t*.94+.05))**.7*(ragged&&i%2?1-ragged:1),y=long*(lift*Math.sin(t*2)-droop*t*t),z=long*t
  xyz.push(-w,y+wide*.16,z,0,y,z,w,y+wide*.16,z)
  if(i)for(let q=0;q<2;q++){const a=(side*(n+1)+i-1)*3+q,b=a+3;faces.push(...(side?[a,b,a+1,a+1,b,b+1]:[a,a+1,b,a+1,b+1,b]))}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(faces);g.computeVertexNormals()
 k.put(g,c,0,0,0,undefined,.08,p=>.86+.3*Math.min(1,Math.abs(p.x)/(wide||1)));g.dispose()
}
export function crown(k:Joiner,colors:readonly number[],x:number,y:number,z:number,n:number,long:number,wide:number,lift=.35,droop=.6,ragged=0){
 for(let i=0;i<n;i++)k.within(x,y,z,{ry:i*2.4+.3},()=>leaf(k,colors[i%colors.length]!,long*(.82+.3*k.roll()),wide,lift+.25*(i%3)/3,droop,ragged))
}
export function palm(k:Joiner,x:number,z:number,h:number,lean=.2,s=1){
 k.tube(0xa2744d,.12*s,[[x,0,z],[x+lean*.3,h*.4,z],[x+lean,h,z]],9)
 for(let i=1;i<9;i++){const t=i/9;k.pole(0x855a3c,x+lean*t*t,h*t,z,.135*s,.035)}
 crown(k,[0x4aa557,0x6cbc54,0x37906a],x+lean,h,z,11,1.5*s,.2*s,.45,.85,.3)
 for(let i=0;i<4;i++)k.ball(0x9a5f35,x+lean+.15*s*Math.cos(i*1.6),h-.1,z+.15*s*Math.sin(i*1.6),.1*s)
}
// Broad split leaves on tall stalks.
export function monstera(k:Joiner,x:number,z:number,s=1){
 for(let i=0;i<7;i++){const a=i*2.4,r=.5*s,h=(.55+.16*i)*s,u=x+r*Math.cos(a),v=z+r*Math.sin(a)
  k.tube(0x3f8a55,.025*s,[[x,0,z],[x+r*.4*Math.cos(a),h*.7,z+r*.4*Math.sin(a)],[u,h,v]],5)
  k.within(u,h,v,{ry:Math.PI/2-a},()=>leaf(k,greens[i%4]!,.8*s,.34*s,.12,.4,.42))}
}
export function cactus(k:Joiner,x:number,z:number,h:number,c:number,bloom:number,arms=true){
 const body=(a:number,y:number,b:number,r:number,tall:number)=>{for(let i=0;i<9;i++){const q=i*.698;k.ball(i%2?c:new T.Color(c).multiplyScalar(1.16).getHex(),a+r*.42*Math.cos(q),y+tall/2,b+r*.42*Math.sin(q),r*.62,tall*.54,r*.62)}
  for(let i=0;i<3;i++)k.ball(bloom,a+r*.4*Math.cos(i*2.1),y+tall*1.03,b+r*.4*Math.sin(i*2.1),r*.3,r*.22,r*.3)}
 body(x,0,z,h*.15,h)
 if(arms)for(const s of [-1,1]){const y=h*(s>0?.42:.3);k.tube(c,h*.075,[[x,y,z],[x+s*h*.24,y,z],[x+s*h*.27,y+h*.12,z]],8);body(x+s*h*.27,y+h*.08,z,h*.09,h*.34)}
}
export function roundCactus(k:Joiner,x:number,z:number,r:number,c:number,bloom:number){
 for(let i=0;i<14;i++){const a=i*.449;k.ball(i%2?c:0xd9c46a,x+r*.35*Math.cos(a),r*.72,z+r*.35*Math.sin(a),r*.68,r*.78,r*.2,{ry:-a})}
 for(let i=0;i<7;i++){const a=i*.9;k.ball(i%2?bloom:0xfff0b0,x+r*.24*Math.cos(a),r*1.47,z+r*.24*Math.sin(a),r*.15,r*.12,r*.15)}
}
export function succulent(k:Joiner,x:number,y:number,z:number,r:number,c:number){
 for(let j=0;j<3;j++)for(let i=0;i<9-j*2;i++){const a=i*Math.PI*2/(9-j*2)+j*.4,q=r*(1-j*.32)
  k.ball(j===2?0xffc3cf:new T.Color(c).multiplyScalar(1+j*.12).getHex(),x+q*.6*Math.cos(a),y+.05+j*r*.22,z+q*.6*Math.sin(a),q*.48,r*.13,r*.2,{ry:-a,rz:.3+j*.3})}
}
export function mushroom(k:Joiner,x:number,y:number,z:number,s:number,c:number,dots=0xfffbe8){
 lathe(k,0xf7ecd8,x,y,z,[[.17*s,0],[.11*s,.2*s],[.09*s,.62*s],[0,.64*s]],12)
 lathe(k,c,x,y+.52*s,z,[[.08*s,.06*s],[.44*s,0],[.46*s,.07*s],[.37*s,.27*s],[.2*s,.4*s],[0,.44*s]],20)
 for(let i=0;i<7;i++){const a=i*2.4,r=(.12+.035*i)*s;k.ball(dots,x+r*Math.cos(a),y+(.92-.75*(r/s)**1.6*1.9)*s,z+r*Math.sin(a),.05*s,.03*s,.05*s)}
}
// A moth orchid on an arching stem, or hanging from above.
export function orchid(k:Joiner,x:number,y:number,z:number,c:number,lip:number,s=1,turn=0){
 k.within(x,y,z,{ry:turn},()=>{
  k.tube(0x5d9a50,.016*s,[[0,0,0],[0,.55*s,.03],[.12*s,.9*s,.08],[.42*s,.98*s,.14]],5)
  for(let i=0;i<5;i++)k.within(0,.02,0,{ry:i*1.3},()=>leaf(k,0x3f8f58,.42*s,.09*s,.2,.3))
  for(let i=0;i<3;i++)k.within((.05+.16*i)*s,(.76+.09*i-.02*i*i)*s,.12*s,{ry:.1,rx:-.12},()=>{
   for(const e of [-1,1])k.ball(c,e*.095*s,.015*s,0,.1*s,.085*s,.018*s,{rz:e*.2})
   for(const a of [Math.PI/2,-2.45,-.7])k.ball(c,.08*s*Math.cos(a),.085*s*Math.sin(a),-.01,.045*s,.075*s,.015*s,{rz:a-Math.PI/2})
   k.ball(lip,0,-.035*s,.035*s,.04*s,.045*s,.035*s);k.ball(0xffe07a,0,.01*s,.035*s,.02*s)
  })
 })
}
export function lotus(k:Joiner,x:number,y:number,z:number,s:number,c:number,open=1){
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){const a=i*.785+j*.39,r=(.24-.07*j)*s*open;k.ball(j===2?0xfff3f6:c,x+r*Math.cos(a),y+(.1+.07*j)*s,z+r*Math.sin(a),.17*s,.055*s,.09*s,{ry:-a,rz:.5+.35*j})}
 k.ball(0xffcf4a,x,y+.17*s,z,.075*s,.06*s,.075*s)
}
export function pad(k:Joiner,x:number,y:number,z:number,r:number,c:number,turn=0){
 const s=new T.Shape();s.moveTo(0,0);s.absarc(0,0,r,.22,Math.PI*2-.22,false);s.closePath()
 const g=new T.ExtrudeGeometry(s,{depth:.035,bevelEnabled:false,curveSegments:26});g.rotateX(-Math.PI/2);k.put(g,c,x,y,z,{ry:turn},.03,p=>1.12-.24*Math.hypot(p.x,p.z)/r);g.dispose()
 for(let i=0;i<9;i++){const a=turn-.22-(i+.5)*(Math.PI*2-.44)/9;k.box(0x9fd06a,x+r*.5*Math.cos(a),y+.04,z-r*.5*Math.sin(-a),r*.86,.012,.022,{ry:-a})}
}
export function rocks(k:Joiner,list:readonly (readonly [number,number,number])[],c=0x9b9690){
 for(const [x,z,r] of list)k.ball(c,x,r*.3,z,r,r*.62,r*.8,{ry:x*3+z,rz:.15})
}
export function bugloss(k:Joiner,c:number,x:number,y:number,z:number,h:number){
 k.pole(0x4c9a4e,x,y+h/2,z,.016,h);for(let i=0;i<9;i++){const t=i/9,a=i*2.4;k.ball(c,x+.06*(1.2-t)*Math.cos(a),y+h*(.5+.52*t),z+.06*(1.2-t)*Math.sin(a),.05*(1.25-t*.7))}
}
