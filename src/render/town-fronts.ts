import * as T from 'three'
import {joiner} from './house-kit.ts'
import type {Kit} from './shop-room.ts'
export function pickHead(k:Kit,c:number,x:number,y:number,z:number,s:number,edge=c){
 const cut=new T.Shape();cut.moveTo(-.52,-.17);cut.quadraticCurveTo(-.2,.1,0,.11);cut.quadraticCurveTo(.2,.1,.52,-.17);cut.quadraticCurveTo(.18,-.03,.08,-.05);cut.lineTo(-.08,-.05);cut.quadraticCurveTo(-.18,-.03,-.52,-.17)
 const g=new T.ExtrudeGeometry(cut,{depth:.05,bevelEnabled:true,bevelSize:.018,bevelThickness:.022,bevelSegments:2,curveSegments:10});g.translate(0,0,-.025);g.scale(s,s,s)
 k.put(g,c,x,y,z,undefined,0,p=>Math.abs(p.x)>.36*s?1.28:1);g.dispose();k.box(edge,x,y+.03*s,z,.17*s,.21*s,.15*s)
}
// A golden acorn, the exchange's own coin.
export function coin(k:Kit,x:number,y:number,z:number,s:number){
 const plate=new T.CylinderGeometry(s,s,.09,30),rim=new T.TorusGeometry(s*.93,.05,8,34)
 k.put(plate,0xf2c65f,x,y,z,{rx:Math.PI/2},0);k.put(rim,0xd6983a,x,y,z+.04,undefined,0);plate.dispose();rim.dispose()
 const nut=new T.LatheGeometry([[0,-.42],[.09,-.36],[.27,-.14],[.32,.08],[.3,.16],[0,.16]].map(([r,h])=>new T.Vector2(r!*s,h!*s)),18)
 nut.scale(1,1,.42);k.put(nut,0xb9743a,x,y-.02*s,z+.055);nut.dispose()
 const cap=new T.LatheGeometry([[.37,.1],[.39,.17],[.33,.32],[.18,.42],[.06,.45],[.05,.58],[0,.58]].map(([r,h])=>new T.Vector2(r!*s,h!*s)),18)
 cap.scale(1,1,.46);k.put(cap,0x7a4a2b,x,y-.02*s,z+.055);cap.dispose()
}
export function gem(k:Kit,c:number,x:number,y:number,z:number,s:number,turn={},lean=0){
 const g=new T.CylinderGeometry(.34,.42,1,6,1),tip=new T.ConeGeometry(.34,.5,6)
 tip.translate(0,.75,0)
 for(const part of [g,tip]){part.scale(s,s*1.1,s);k.put(part,c,x,y,z,{...turn,rz:lean},.05,(_,n)=>.82+.36*Math.max(0,n.x*.5+n.y*.6));part.dispose()}
}
export function oreCart(seed:number){
 const k=joiner(seed),steel=0x6f7a86
 for(const s of [-1,1]){
  k.box(steel,s*.46,.66,0,.07,.62,1.24,{rz:-s*.16});k.box(steel,0,.66,s*.6,.94,.62,.07,{rx:s*.14})
  k.box(0xc97f42,s*.52,.98,0,.1,.09,1.42);k.box(0xc97f42,0,.98,s*.67,1.1,.09,.1)
  for(let i=-2;i<=2;i++)k.ball(0xc3ccd0,s*.515,.72,i*.25,.028)
  for(const e of [-1,1]){const w=new T.TorusGeometry(.17,.045,7,18);k.put(w,0x454b54,s*.36,.2,e*.36,{ry:Math.PI/2});w.dispose();for(let j=0;j<4;j++)k.pole(0x59616b,s*.36,.2,e*.36,.018,.32,{rx:j*Math.PI/4});k.ball(0x8a929b,s*.4,.2,e*.36,.05)}
  k.pole(0x59616b,0,.2,s*.36,.03,.74,{rz:Math.PI/2})
 }
 k.box(0x59616b,0,.38,0,.74,.07,1.1)
 const ore=[0x4a4751,0x5b5762,0xc98b5a,0x8f8a94,0xf2c65f,0x4a4751]
 for(let i=0;i<24;i++){const a=i*2.4,r=.075*Math.sqrt(i);k.box(ore[i%6]!,Math.cos(a)*r*.95,1.0+.16*(1-i/24)+.03*k.roll(),Math.sin(a)*r*1.45,.22,.18,.2,{rx:a,ry:a*1.3},.14)}
 gem(k,0xe2506c,.12,1.12,.16,.2,{ry:.4},.5)
 const m=k.bake('ore-cart');return m
}
