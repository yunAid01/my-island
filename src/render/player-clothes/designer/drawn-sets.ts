import * as T from 'three'
import type {DesignerOutfit} from '../../../world/wardrobe/designer-clothes.ts'
import {shape} from '../../pets/toys.ts'
import {clothShell,cord,hoop,lid,panel,plain,type Rows,type Shell,type Spot} from './surface.ts'
import {print} from './t1-mark.ts'
import {bathLettering} from './lettering.ts'

// Two sets made after a hand drawing: the bath-house tee and the dungarees.
const turn=Math.PI/180,{lerp,smoothstep}=T.MathUtils
const shade=(color:number,by:number)=>new T.Color(color).multiplyScalar(by).getHex()
const teeRows:Rows=[[.315,.415],[.34,.436],[.50,.434],[.64,.426],[.74,.398],[.82,.345],[.88,.272],[.915,.225]]
const teeDepth=.775
const neckline=(p:T.Group,s:Shell,color:number)=>cord(p,s,color,.0125,Array.from({length:24},(_,i)=>{const a=i*Math.PI/12;return [a,.872-.045*Math.max(0,Math.cos(a))] as Spot}),2,true)
export function spaTee(p:T.Group,o:DesignerOutfit){
 // A shorter tee, so that the seat of the round trousers shows below it.
 const s=clothShell([[.385,.425],[.405,.446],...teeRows.slice(2)],teeDepth),seat=clothShell([[.275,.35],[.30,.405],[.37,.43],[.43,.40]],teeDepth+.02)
 plain(p,seat,o.lower,6);lid(p,seat,o.lower)
 plain(p,s,o.color,16);lid(p,s,o.color);hoop(p,s,shade(o.color,.9),.012,.398);neckline(p,s,shade(o.color,.88))
 print(p,s,bathLettering(),o.trim,.105,.665,.43,.008)
}

const bibRows:Rows=[[.30,.425],[.325,.452],[.42,.462],[.54,.452],[.64,.438],[.74,.408],[.82,.355],[.88,.282],[.915,.235]]
// The bib stands high in front, dips under the arms and rises again behind.
const bibTop=(a:number)=>.725-.155*smoothstep(Math.abs(Math.sin(a)),.62,.98)-(Math.cos(a)<0?.035:0)
export function dungarees(p:T.Group,o:DesignerOutfit){
 const s=clothShell(teeRows,teeDepth),d=clothShell(bibRows,teeDepth+.01),round=2*Math.PI,seam=shade(o.trim,.78)
 plain(p,s,o.color,16);neckline(p,s,shade(o.color,.82))
 panel(p,d,o.trim,u=>[u*round,bibTop(u*round)],u=>[u*round,d.low],56,10);lid(p,d,o.trim)
 cord(p,d,seam,.0095,Array.from({length:56},(_,i)=>{const a=i*round/56;return [a,bibTop(a)-.004] as Spot}),1,true)
 for(const k of [-1,1])for(const back of [false,true]){
  // Straps run from the button over the shoulder and down behind.
  const at=(u:number,w:number):Spot=>{const a=lerp(39,46,u)+w;return [k*(back?180-a:a)*turn,lerp(back?.66:.69,.912,u)]}
  const near=(u:number)=>at(u,-8.5-4*u),far=(u:number)=>at(u,8.5+4*u),flip=(k>0)===back
  panel(p,d,o.trim,flip?far:near,flip?near:far,8,3,.007)
  for(const edge of [near,far])cord(p,d,seam,.006,[0,.5,1].map(edge),3)
  if(!back)button(p,d,o.accent,at(0,0))
 }
 // A half-moon pocket, straight along the top like the drawing.
 const half=.215,top=.575,drop=.165,x=(u:number)=>half*(2*u-1),low=(u:number)=>top-drop*Math.sqrt(Math.max(0,1-(2*u-1)**2))**.8
 const spot=(x:number,y:number):Spot=>{let a=0,b=Math.PI/2;for(let i=0;i<18;i++){const m=(a+b)/2;if(d.at(m,y).x<Math.abs(x))a=m;else b=m}return [Math.sign(x)*a,y]}
 panel(p,d,o.accent,u=>spot(x(u),top),u=>spot(x(u),low(u)),24,6,.012)
 cord(p,d,shade(o.accent,.72),.0085,[...Array.from({length:25},(_,i)=>spot(x(i/24),low(i/24)-.001)),...Array.from({length:8},(_,i)=>spot(x(1-(i+1)/9),top))],1,true)
}
// A big flat button lying on the cloth, with two holes.
function button(p:T.Group,s:Shell,color:number,[a,y]:Spot){
 const at=s.at(a,y),out=s.at(a,y,1).sub(at),face=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),out),pin=new T.Group()
 pin.position.copy(at);pin.quaternion.copy(face);p.add(pin)
 shape(pin,new T.CylinderGeometry(.074,.081,.028,24),color,0,.012,0)
 shape(pin,new T.TorusGeometry(.064,.0095,6,24).rotateX(Math.PI/2),shade(color,.84),0,.025,0)
 for(const k of [-1,1])shape(pin,new T.CylinderGeometry(.0105,.0105,.006,10),shade(color,.42),k*.02,.026,0)
}
