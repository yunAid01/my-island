import {sheet,type V,type Lines,hullLines,yard} from '../boats/boat-form.ts'
type Ship=ReturnType<typeof yard>
const oak=0x9b613a,gold=0xe5ad45,dark=0x65402d,cream=0xfff3d9
/** Thin colored relief follows the exact structural hull rather than floating. */
export function shipDetail(y:Ship,lines:Lines){
 const l=hullLines(lines)
 const side=(u:number,s:number,h:number,offset=.006):V=>[s*(l.wide(u,h)+offset),h,l.z(u,l.height(u,h))]
 // Horizontal plank joins and staggered butts follow the rising sheer.
 for(const s of [-1,1]){
  for(const base of [.31,.385,.445]){
   y.put(sheet(30,1,(u,v)=>side(.02+.94*u,s,base+lines.sheer*(.02+.94*u)**2.2*.85+(v-.5)*.012)),0x80502e)
   for(let j=0;j<6;j++){
    const u=.11+j*.13+(base>.4?.04:0),h=base+lines.sheer*u**2.2*.85
    y.put(sheet(1,1,(a,v)=>side(u+(v-.5)*.004,s,h+a*.067)),0x80502e)
   }
  }
  // Distinct rail struts, each actually socketed into the curved gunwale.
  const rail=(u:number,h:number):V=>[s*(l.half(u)-.03),l.rim(u)+h,l.z(u,1)]
  y.put(sheet(24,1,(a,v)=>rail(.29+.48*a,.23+v*.038)),dark)
  for(let j=0;j<8;j++){
   const u=.29+j*.48/7
   y.put(sheet(1,1,(a,v)=>rail(u+(v-.5)*.008,-.025+a*.29)),gold)
  }
  // Hull-mounted rope cleats at the real deck rim.
  for(const u of [.31,.72]){
   const [x,h,z]=rail(u,.015)
   y.slab(oak,[x,h,z],[.14,.07,.22],.015)
   y.slab(dark,[x,h+.06,z],[.13,.045,.16],.01)
  }
 }
 // Low inset stern coachhouse replaces the blank raised quarterdeck roof.
 const x=.46,z0=-2.74,z1=-1.86,bottom=1.13,top=1.43,ridge=1.61
 const plank=(v:number)=>Math.floor(v*11)%2===0?0xc49059:0xd19b62
 for(const s of [-1,1]){
  y.put(sheet(6,8,(a,v)=>[s*x,bottom+a*(top-bottom),z0+(z1-z0)*v]),(_x,_h,z)=>plank((z-z0)/(z1-z0)))
  y.put(sheet(4,10,(a,v)=>[s*(x+.04)*v,ridge-(ridge-top)*v,z0-.055+(z1-z0+.11)*a]),(px)=>Math.abs(px)>.44?gold:0x37668a)
  y.put(sheet(1,1,(a,v)=>[s*(x+.047),top+.008-v*.035,z0-.055+(z1-z0+.11)*a]),gold)
  for(const z of [-2.55,-2.11]){
   y.slab(dark,[s*(x+.01),1.29,z],[.052,.23,.24],.018)
   y.slab(0x91bfc9,[s*(x+.04),1.29,z],[.03,.164,.18],.012)
   y.put(sheet(1,1,(a,v)=>[s*(x+.058),1.208+a*.164,z+(v-.5)*.018]),cream)
   y.put(sheet(1,1,(a,v)=>[s*(x+.058),1.29+(a-.5)*.018,z+(v-.5)*.18]),cream)
  }
 }
 for(const z of [z0,z1]){
  y.put(sheet(3,8,(a,v)=>[(v*2-1)*x,bottom+a*(top-bottom),z]),oak)
  y.put(sheet(3,8,(a,v)=>[(v*2-1)*x,top+a*(ridge-top)*(1-Math.abs(v*2-1)),z]),cream)
 }
 y.slab(dark,[0,1.275,z1+.017],[.21,.29,.035],.02)
 y.slab(gold,[.06,1.26,z1+.041],[.025,.025,.025],.005)
 // Wooden hatch and clear framed skylight, below the lowest sails.
 y.slab(dark,[0,.46,.58],[.53,.08,.42],.025)
 y.slab(oak,[0,.52,.58],[.45,.075,.34],.02)
 for(const s of [-1,1]){
  y.put(sheet(1,1,(a,v)=>[s*(.05+.17*v),.67-.11*v,.44+.28*a]),0x98bdc4)
  y.put(sheet(1,1,(a,v)=>[s*(.04+.18*v),.675-.11*v,.44+a*.28]),(px,_h,z)=>Math.abs(px)<.07||Math.abs(z-.58)<.02?cream:0x98bdc4)
 }
 // A waist capstan, stepped onto the fixed deck, not a floating sphere.
 y.lathe(dark,[[.15,0],[.17,.035],[.14,.075],[.10,.11],[.10,.28],[.15,.30],[.15,.34],[0,.34]],[0,.42,-.78],undefined,12)
 for(const s of [-1,1])y.slab(oak,[0,.725,-.78],[.48,.035,.045],.012,[0,s*Math.PI/4,0])
}
