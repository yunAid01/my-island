import * as T from 'three'
import {joiner} from '../../parts/house-kit.ts'
import type {Kit} from '../../shops/shop-room.ts'
import {ball,melt,sculpt} from '../../parts/soft-form.ts'
import {planted,type Planting} from './grove.ts'
import {crag,mountain} from './landforms.ts'
import type {ArenaTheme} from './themes.ts'

// What stands on each horizon beyond the far shore.
const stone=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.92})
const solid=(g:T.BufferGeometry,x:number,y:number,z:number,turn=0)=>{const m=new T.Mesh(g,stone());m.position.set(x,y,z);m.rotation.y=turn;return m}
const lathe=(k:Kit,c:number,x:number,y:number,z:number,rows:readonly (readonly [number,number])[],n=28)=>{const g=new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),n);k.put(g,c,x,y,z,undefined,.02);g.dispose()}
function lighthouse(k:Kit,x:number,y:number,z:number){
 const r=(h:number)=>1.05+.75*(1-h/9)**2
 for(let i=0;i<6;i++){const a=i*1.5,b=a+1.5;lathe(k,i%2?0xd9543f:0xfbf5e8,x,y,z,[0,.5,1].map(t=>[r(a+(b-a)*t),a+(b-a)*t] as const))}
 lathe(k,0xe3e3dc,x,y,z,[[2.5,-.5],[2.5,.1],[2.2,.3],[1.8,.3]]);lathe(k,0x23508a,x,y+9,z,[[1.05,0],[1.75,.22],[1.75,.4],[0,.4]])
 for(let i=0;i<14;i++){const a=i*Math.PI/7;k.pole(0xfbf5e8,x+1.62*Math.cos(a),y+9.75,z+1.62*Math.sin(a),.045,.75)}
 lathe(k,0xffe7a0,x,y+9.4,z,[[.78,0],[.78,1.5]]);for(let i=0;i<8;i++){const a=i*Math.PI/4;k.pole(0x23508a,x+.8*Math.cos(a),y+10.15,z+.8*Math.sin(a),.05,1.5)}
 lathe(k,0x3a7fc4,x,y+10.9,z,[[1.15,0],[.98,.35],[.6,.85],[.16,1.15],[.16,1.4],[0,1.5]])
 for(let i=0;i<3;i++)k.box(0x31536b,x,y+2+i*2.4,z+r(2+i*2.4)-.02,.42,.66,.1);k.box(0x7a4a33,x,y+.85,z+1.74,.8,1.5,.14)
}
// A small sailing boat: a lofted hull, planked deck, boom and two full sails.
function sailboat(k:Kit,x:number,z:number,s:number,turn:number,hull:number){
 k.within(x,0,z,{ry:turn},()=>{
  const g=new T.BoxGeometry(1,1,1,14,5,8),p=g.attributes.position!
  for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=p.getY(i)+.5,w=p.getZ(i)*2,beam=(1-Math.abs(u)**2.6)*(.45+.55*Math.sqrt(v))*.85;p.setXYZ(i,(u*2.5+.35*u*v)*s,(v*1.05-.35+.32*u*u*v)*s,w*beam*s)}
  k.put(g,hull,0,0,0,undefined,.03);g.dispose()
  k.box(0xfffaf0,0,.72*s,0,4*s,.1*s,1.45*s);k.box(0xd8aa6c,-.6*s,.98*s,0,1.3*s,.5*s,.85*s);k.pole(0x8a5f3e,.3*s,3.5*s,0,.075*s,5.8*s);k.tube(0x8a5f3e,.05*s,[[.3*s,1.5*s,0],[-2.1*s,1.45*s,0]],6)
  const sail=(a:number,b:number,foot:number,top:number,belly:number,c:number)=>{const g=new T.PlaneGeometry(1,1,8,10),q=g.attributes.position!;for(let i=0;i<q.count;i++){const u=q.getX(i)+.5,v=q.getY(i)+.5;q.setXYZ(i,(a+(b-a)*u*(1-v))*s,(foot+(top-foot)*v)*s,belly*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)*(1-.4*v)*s)}for(const side of [0,1]){const f=g.clone();if(side){f.index!.array.reverse()}f.computeVertexNormals();k.put(f,c,0,0,0,undefined,.02);f.dispose()}g.dispose()}
  sail(.2,-2,1.6,6.2,.5,0xfffaf0);sail(.42,2.3,1.2,5.6,.42,0xffe9c4)
 })
}
function cottage(k:Kit,x:number,y:number,z:number,s:number,roof:number){
 k.box(0xfff3dc,x,y+1*s,z,2.6*s,2*s,2*s);k.box(0xa3683f,x,y+.1*s,z,2.8*s,.25*s,2.2*s)
 const g=new T.CylinderGeometry(.12*s,2.05*s,1.5*s,4,1);g.rotateY(Math.PI/4);g.scale(1,1,.82);k.put(g,roof,x,y+2.7*s,z);g.dispose()
 k.box(0x7a4a33,x,y+.75*s,z+1.02*s,.6*s,1.2*s,.08*s);for(const e of [-1,1])k.box(0x9fdcec,x+e*.85*s,y+1.15*s,z+1.02*s,.5*s,.55*s,.06*s);k.box(0xc46b4f,x+.7*s,y+3.1*s,z,.36*s,1*s,.36*s)
}
const many=(n:number,from:number,to:number,y:number,size:number):Planting[]=>Array.from({length:n},(_,i)=>{const w=Math.sin(i*12.9)*.5+.5,u=(i+.5)/n;return {x:-54+108*u+4*(w-.5),y,z:-(from+(to-from)*w),s:size*(.7+.6*w),turn:i*2.4}})
export function backdrop({shore,tints,rock}:ArenaTheme){
 const root=new T.Group(),[a,b,c]=tints as [number,number,number],k=joiner(1213);root.name='arena-backdrop'
 const crags=(places:readonly Planting[],stoneColor:number,crown:number,w=1,h=1)=>[3,8].forEach((seed,j)=>root.add(planted(crag(w,h,w*.8,stoneColor,crown,seed),places.filter((_,i)=>i%2===j),'arena-crag',stone())))
 switch(shore){
  case 'isles':lighthouse(k,-21,1.7,-41);cottage(k,20,2.5,-43,1,0xd9674e);cottage(k,24.5,2.7,-45,1.15,0x3a7fc4);cottage(k,29,2.4,-43,.9,0xe0a040)
   sailboat(k,8.5,-37,1,.35,0xb5553f);sailboat(k,15,-46,.85,-.3,0x3f7f9c);crags(many(5,88,96,.5,9.5),0x8fb6b4,0x9ccf9a,1.5,.95);break
  case 'volcano':for(const [x,z,s,i] of [[-27,-62,1,1],[5,-70,1.6,4],[33,-60,.85,7]] as const)root.add(solid(mountain(13*s,10.5*s,a,b,c,i),x,-1,z));break
  case 'ice':crags(many(15,54,72,.4,4.4),0xa9d8e8,0xffffff,.95,1.25);break
  case 'moon':crags(many(9,54,68,0,6),a,0xe6e0f6,1.5,.9);break
  case 'dune':crags(many(10,56,70,.2,4.6),0xc98a52,0xeab873,1.35,.95);break
  case 'jungle':for(const [x,s,i] of [[-24,1,2],[14,1.35,5],[40,.9,8]] as const)root.add(solid(mountain(15*s,10*s,0x5f9a63,0x3f7f52,undefined,i,.24),x,-1,-68));break
  case 'coral':crags(many(12,56,70,0,4.4),rock,c,1,1.15);break
  case 'autumn':for(const [x,s,i] of [[-30,1,3],[8,1.3,6],[36,1,9]] as const)root.add(solid(mountain(17*s,8*s,0xb98a6a,0xc9803f,undefined,i,.28),x,-1,-68));break
 }
 if(shore==='cloud'||shore==='isles'||shore==='moon'){
  const puff=sculpt([{form:melt(.35,ball(0,0,0,.8,.42,.42),ball(-.75,-.08,.05,.55,.32,.36),ball(.78,-.06,0,.6,.34,.36),ball(.22,.3,0,.5,.4,.36),ball(-.3,.22,.08,.42,.34,.32)),paint:(_x,y)=>y<-.12?b:0xffffff,cell:.11}])
  if(shore!=='moon')root.add(planted(puff,shore==='cloud'?many(13,40,66,3,4.6).map((p,i)=>({...p,y:i%3*3.6,turn:Math.sin(i)*.4})):many(6,72,78,15,5).map((p,i)=>({...p,y:12+i%3*3,turn:Math.sin(i)*.4})),'arena-clouds',new T.MeshStandardMaterial({vertexColors:true,roughness:1,emissive:0xffffff,emissiveIntensity:.12}),.8))
  else puff.dispose()
 }
 if(shore==='isles'){const m=k.bake('arena-harbour');m.castShadow=m.receiveShadow=false;root.add(m)}
 return root
}
