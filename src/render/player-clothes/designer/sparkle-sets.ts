import * as T from 'three'
import type {DesignerOutfit} from '../../../world/wardrobe/designer-clothes.ts'
import {shape} from '../../pets/toys.ts'
import {clothShell,cord,hoop,lid,panel,plain,type Rows,type Shell,type Spot} from './surface.ts'
import {brightEyes,placeOn,puff,round,spotOn,stitches} from './patches.ts'

// The bright-eye collection: tangerine dungarees and the pink tee with shorts.
const turn=Math.PI/180,{lerp,smoothstep}=T.MathUtils,full=2*Math.PI,thread=0xffe9c9
const shade=(color:number,by:number)=>new T.Color(color).multiplyScalar(by).getHex()
const teeRows:Rows=[[.385,.43],[.405,.45],[.50,.438],[.64,.426],[.74,.398],[.82,.345],[.88,.272],[.915,.225]]
const depth=.775
const ring=(y:number)=>(u:number):Spot=>[u*full,y]
const collar=(a:number)=>.872-.045*Math.max(0,Math.cos(a))
function neck(p:T.Group,s:Shell,color:number){
 cord(p,s,shade(color,.9),.0175,Array.from({length:24},(_,i)=>[i*full/24,collar(i*full/24)] as Spot),2,true)
 stitches(p,s,thread,u=>{const a=(u-.5)*Math.PI;return [a,collar(a)-.034]},9)
}
export function pinkSet(p:T.Group,o:DesignerOutfit){
 const s=clothShell(teeRows,depth),seat=clothShell([[.265,.36],[.29,.42],[.36,.438],[.43,.41]],depth+.02),on=placeOn(s)
 plain(p,seat,o.lower,6);lid(p,seat,o.lower)
 plain(p,s,o.color,16);lid(p,s,o.color);hoop(p,s,shade(o.color,.92),.013,.398);neck(p,s,o.color)
 stitches(p,s,thread,ring(.43),30)
 // The padded face: cheeks wider than the brow, ears that flop outwards.
 const white=0xfbf8f3,y=.60
 const head=(a:number)=>{const low=Math.max(0,-Math.sin(a));return [(.155+.045*low)*Math.cos(a),y+.125*Math.sin(a)] as const}
 for(const k of [-1,1])puff(p,on,white,a=>{
  const u=Math.cos(a),v=Math.sin(a),x=.062*u,drop=.03*v-.55*x*x/.062
  return [k*(.195+x),y+.078+drop-.016*u] as const
 },.016,.004,20)
 puff(p,on,white,head,.022,.005,36)
 stitches(p,{...s,at:(a,v,lift=0)=>s.at(a,v,lift+.016)},0xe3d3bb,u=>{const [x,v]=head(u*full);return spotOn(s,x*.9,y+(v-y)*.9)},30,.0028)
 brightEyes(p,(x,v,lift=0)=>on(x,v,lift+.024),0,y+.02,.042,.066)
 for(const [x,v,w,h] of [[-.016,-.062,.021,.014],[.016,-.062,.021,.014],[0,-.084,.027,.014]] as const)puff(p,on,0xf06aa4,round(x,y+v,w,h),.018,.022,14)
}

const bibRows:Rows=[[.285,.41],[.31,.448],[.42,.465],[.54,.456],[.64,.440],[.74,.410],[.82,.357],[.88,.284],[.915,.237]]
const bibTop=(a:number)=>.725-.20*smoothstep(Math.abs(Math.sin(a)),.52,.94)-(Math.cos(a)<0?.03:0)
export function tangerine(p:T.Group,o:DesignerOutfit){
 const s=clothShell([[.315,.415],[.34,.436],...teeRows.slice(2)],depth),d=clothShell(bibRows,depth+.01)
 plain(p,s,o.color,16);neck(p,s,o.color)
 panel(p,d,o.trim,u=>[u*full,bibTop(u*full)],u=>[u*full,d.low],56,10);lid(p,d,o.trim)
 cord(p,d,shade(o.trim,.9),.0105,Array.from({length:56},(_,i)=>{const a=i*full/56;return [a,bibTop(a)-.004] as Spot}),1,true)
 stitches(p,d,thread,u=>[u*full,bibTop(u*full)-.032],38)
 for(const k of [-1,1])stitches(p,d,thread,u=>[k*Math.PI/2,lerp(.46,.31,u)],4)
 for(const k of [-1,1])for(const back of [false,true]){
  const at=(u:number,w:number):Spot=>{const a=lerp(33,44,u)+w;return [k*(back?180-a:a)*turn,lerp(back?.665:.70,.912,u)]}
  const near=(u:number)=>at(u,-9-4*u),far=(u:number)=>at(u,9+4*u),flip=(k>0)===back
  panel(p,d,o.trim,flip?far:near,flip?near:far,8,3,.008)
  for(const w of [-6.5,6.5])stitches(p,d,thread,u=>at(.12+u*.8,w*(1+.35*u)),4,.005)
  if(!back){const pin=d.at(...at(0,0),.018);shape(p,new T.SphereGeometry(1,16,12),o.accent,pin.x,pin.y,pin.z,.04,.04,.03)}
 }
 // A square butter pocket with soft corners, low between the buttons.
 const box=(w:number,h:number)=>(a:number)=>{const c=Math.cos(a),v=Math.sin(a);return [w*Math.sign(c)*Math.abs(c)**.34,.535+h*Math.sign(v)*Math.abs(v)**.34] as const}
 puff(p,placeOn(d),0xf9dd78,box(.15,.088),.018,.006,40)
 const edge=box(.126,.065),over={...d,at:(a:number,y:number,lift=0)=>d.at(a,y,lift+.024)}
 stitches(p,over,0xe0b648,u=>spotOn(d,...edge(u*full)),20,.0045)
}

// Long sleeves for the dungarees, short ones for the tee, both hemmed by hand.
export function sparkleSleeve(p:T.Group,o:DesignerOutfit,top:Rows){
 const long=o.designer==='tangerine',low=long?-.44:-.31
 const s=clothShell(long?[[low-.02,.50],[low,.555],[-.24,.60],[.0,.60],[.12,.57],...top]:[[low-.02,.49],[low,.535],[-.08,.545],[.12,.535],...top],1,.95)
 plain(p,s,o.color,12);hoop(p,s,shade(o.color,.92),.03,low)
 stitches(p,s,thread,ring(low+.10),9,.016)
}
