// Pieces the four new-town fronts share.
import * as T from 'three'
import {shape} from '../pets/toys.ts'
import {litGlass} from '../parts/window-glow.ts'
import type {Kit} from '../shops/shop-room.ts'

// The outsides of the exchange, the pet shop, the mine and its shop. Each is
// baked into one mesh, plus its lit glass and one painted sign.
export const wood=0x7b4a33,dark=0x4b3029,gold=0xe8b14a,snow=0xf6fcff
export const pane=new T.BoxGeometry(1,1,1),disc=new T.CylinderGeometry(1,1,1,28)
export const glass=(g:T.Group,x:number,y:number,z:number,w:number,h:number)=>litGlass(shape(g,pane,0xffdf9c,x,y,z,w,h,.04),0xffd98a)
export const turned=(k:Kit,c:number,x:number,y:number,z:number,rows:readonly (readonly [number,number])[],segments=20)=>{
 const g=new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),segments);k.put(g,c,x,y,z);g.dispose()
}
export function windowFrame(k:Kit,c:number,x:number,y:number,z:number,w:number,h:number,bars=1){
 for(const s of [-1,1]){k.box(c,x+s*(w/2+.045),y,z,.1,h+.18,.12);k.box(c,x,y+s*(h/2+.045),z,w+.18,.1,.12)}
 for(let i=1;i<=bars;i++)k.box(c,x-w/2+w*i/(bars+1),y,z,.045,h,.07)
 k.box(c,x,y+h*.16,z,w,.045,.07);k.box(c,x,y-h/2-.12,z+.06,w+.32,.07,.2)
}
// The two-pointed head of a pickaxe, socket at the origin, points left and right.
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
