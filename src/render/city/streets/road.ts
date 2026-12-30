import {type Kit} from '../city-kit.ts'
import {made} from '../city-finish.ts'
import {PI,sin,floor,asphalt,white,yellow,kerb,gutter,lineY,type Gap,cut} from './paint.ts'

const tar=new Set([asphalt,0x4a535d,0x5a646e,0x47515b])
// A strip running along a road: from a to b on the road axis, offset across it.
function strip(k:Kit,alongX:boolean,c:number,centre:number,a:number,b:number,off:number,w:number,y:number,h=.006){
 k.as(tar.has(c)?made.asphalt:c===kerb||c===gutter?made.stone:made.paint)
 if(alongX)k.box(c,(a+b)/2,y,centre+off,b-a,h,w);else k.box(c,centre+off,y,(a+b)/2,w,h,b-a)
}
type Road={alongX:boolean,centre:number,a:number,b:number,half:number,double:boolean,marks:readonly Gap[],openings:readonly [side:-1|1,gap:Gap][]}
export function roadway(k:Kit,r:Road){
 const {alongX,centre,a,b,half}=r
 strip(k,alongX,asphalt,centre,a,b,0,half*2,.025,.05)
 for(const side of [-1,1] as const){
  const open=r.openings.filter(([s])=>s===side).map(([,g])=>g)
  for(const [p,q] of cut(a,b,open)){
   strip(k,alongX,kerb,centre,p,q,side*(half+.125),.25,.075,.15)
   strip(k,alongX,gutter,centre,p,q,side*(half-.15),.3,.051,.004)
  }
  for(const [p,q] of cut(a,b,[...open,...r.marks]))strip(k,alongX,white,centre,p,q,side*(half-.45),.15,lineY)
  // Tyre polish: two darker bands where wheels run in each lane.
  const lane=r.double?side*1.5:0
  if(r.double||side>0)for(const w of [-.8,.8])for(const [p,q] of cut(a,b,r.marks))strip(k,alongX,0x4a535d,centre,p,q,lane+w,.42,.0505,.001)
 }
 if(r.double)for(const [p,q] of cut(a,b,r.marks))for(const s of [-1,1])strip(k,alongX,yellow,centre,p,q,s*.11,.12,lineY)
 // Patches of newer and older asphalt, manholes and drains at the kerb.
 const len=b-a,seed=centre*7.1+(alongX?3:9)
 for(let i=0;i<len/22;i++){
  const u=a+((sin(seed+i*12.9898)*43758.5453)%1+1)%1*len,v=((sin(seed*2.3+i*78.233)*43758.5453)%1+1)%1
  strip(k,alongX,v<.5?0x5a646e:0x47515b,centre,u,u+1.4+v*2.4,(v-.5)*half,1+v*1.2,.0503,.001)
 }
 for(let u=a+9;u<b-4;u+=31){
  const off=(r.double?1.5:0)*(floor(u)%2?1:-1)
  if(alongX){k.cyl(0x6b737a,u,.052,centre+off,.36,.004,10);k.cyl(0x3e454c,u,.054,centre+off,.3,.004,10)}
  else{k.cyl(0x6b737a,centre+off,.052,u,.36,.004,10);k.cyl(0x3e454c,centre+off,.054,u,.3,.004,10)}
 }
 for(const side of [-1,1] as const){
  const open=r.openings.filter(([s])=>s===side).map(([,g])=>g)
  for(let u=a+4;u<b-2;u+=18){
   if(open.some(([g0,g1])=>u>g0-1.5&&u<g1+1.5)||r.marks.some(([g0,g1])=>u>g0&&u<g1))continue
   strip(k,alongX,0x2f353b,centre,u-.45,u+.45,side*(half-.2),.34,.053,.004)
   for(let i=0;i<4;i++)strip(k,alongX,0x80878e,centre,u-.33+i*.22,u-.27+i*.22,side*(half-.2),.3,.056,.004)
  }
 }
}
export function arrowGlyph(g:CanvasRenderingContext2D,x:number,y:number,size:number,dir:'up'|'left'|'right'|'upRight'){
 g.save();g.translate(x,y);g.rotate({up:0,left:-PI/2,right:PI/2,upRight:0}[dir])
 g.fillStyle='#fff';g.beginPath()
 if(dir==='upRight'){
  g.moveTo(-size*.1,size*.6);g.lineTo(-size*.1,-size*.05);g.quadraticCurveTo(-size*.1,-size*.25,size*.15,-size*.25);g.lineTo(size*.15,-size*.45);g.lineTo(size*.55,-size*.15);g.lineTo(size*.15,size*.15);g.lineTo(size*.15,-size*.05);g.lineTo(size*.1,-size*.05);g.lineTo(size*.1,size*.6)
 }else{
  g.moveTo(-size*.1,size*.6);g.lineTo(-size*.1,-size*.1);g.lineTo(-size*.38,-size*.1);g.lineTo(0,-size*.6);g.lineTo(size*.38,-size*.1);g.lineTo(size*.1,-size*.1);g.lineTo(size*.1,size*.6)
 }
 g.closePath();g.fill();g.restore()
}
