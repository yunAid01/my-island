import {soft,type Kit} from '../city/city-kit.ts'
import {made} from '../city/city-finish.ts'
type Block={x:number;z:number;w:number;d:number;h:number;base:number}
const stone=0xeee9db,trim=0xf7f4e8,ink=0x344b55,glass=0x66a7b9
// Invented compact silhouettes inspired by contrasting pale-stone modern
// architecture, vertical louvers and recessed glass. Same safe footprints.
export function modernAcademic(k:Kit,b:Block){
 const {x,z,w,d,h,base}=b,front=z+d/2
 k.as(made.ashlar).box(ink,x,base+1.85,z,w,3.7,d)
 k.as(made.stone).box(stone,x,base+3.6+(h-3.6)/2,z,w,h-3.6,d)
 for(const side of [-1,1]){
  const zz=z+side*(d/2+.06)
  k.box(0x355968,x,base+1.93,zz,w-2,3.3,.115)
  for(let i=0;i<11;i++){
   const px=x+((i+.5)/11-.5)*(w-2)
   k.box(glass,px,base+1.92,zz+side*.08,(w-2)/11-.20,2.98,.08)
   k.box(ink,px,base+1.92,zz+side*.14,.12,3.3,.15)
  }
  k.box(0x447080,x,base+h-3.2,zz,w-1.0,4.35,.12)
  for(let i=0;i<30;i++){
   const px=x+((i+.5)/30-.5)*(w-1)
   k.box(trim,px,base+h-3.2,zz+side*.16,.18,4.48,.31)
  }
  k.box(trim,x,base+4.55,zz+side*.15,w+.25,.27,.35)
  k.box(ink,x+w*.19,base+3.89,zz+side*.09,w*.34,.10,.17)
 }
 for(const s of [-1,1]){
  const xx=x+s*(w/2+.09)
  k.box(0x426d7b,xx,base+h-3.2,z,.13,4.35,d-1.0)
  for(let i=0;i<17;i++)k.box(trim,xx+s*.14,base+h-3.2,z+((i+.5)/17-.5)*(d-1),.28,4.47,.17)
 }
 // Dark colonnade grounds the floating-looking white upper storeys.
 for(let i=0;i<8;i++){const px=x+((i+.5)/8-.5)*(w-1.8);k.geo(soft,0x5b6060,px,base+1.74,front+.18,.38,3.48,.44)}
 k.box(trim,x,base+h+.05,z,w+.3,.18,d+.3)
 k.box(stone,x-w*.18,base+h+.48,z-d*.14,w*.42,.74,d*.37)
}
export function twinAcademic(k:Kit,b:Block){
 const {x,z,w,d,h,base}=b,wing=w*.39,off=w*.305,mid=w-2*wing,front=z+d/2
 k.as(made.ashlar).box(ink,x,base+1.55,z,w,3.1,d)
 k.box(0x548b9c,x,base+h*.44,z,mid+.15,h*.83,d-.6)
 for(const s of [-1,1]){
  const px=x+s*off
  k.as(made.ashlar).box(stone,px,base+3.1+(h-3.1)/2,z,wing,h-3.1,d)
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
   const xx=px+((i+.5)/5-.5)*(wing-.8),y=base+4+j*(h-4.7)/4
   k.box(ink,xx,y,front+.04,1.06,1.12,.07)
   k.box(glass,xx,y,front+.098,.91,1.0,.05)
   k.box(trim,xx,y-.62,front+.135,1.19,.085,.14)
   k.box(0x659aaa,xx,y,z-d/2-.05,.91,1,.08)
  }
  k.box(trim,px,base+h+.05,z,wing+.22,.21,d+.3)
 }
 // Blue connector has a lower roof and clean visible mullions.
 const bridge=front-.3
 for(let i=1;i<5;i++)k.box(0x345f70,x,base+1.0+i*h*.16,bridge,mid,.085,.12)
 for(let i=0;i<=6;i++)k.box(0x456f7e,x-mid/2+i*mid/6,base+h*.44,bridge,.08,h*.8,.14)
 k.box(trim,x,base+h*.88,z,mid+.3,.18,d-.48)
}
