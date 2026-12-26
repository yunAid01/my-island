// Public north lawn, independent of world membership and private house saves.
// A future fifth lot is only a surveyed parcel; no fifth seat/door is activated.
export const fifthHillLot={x:-24,z:-125,door:{x:-24,z:-120.09},bounds:{left:-34.8,right:-7,back:-134,front:-111}} as const
export const parkLanes=[
 [[39.4,-72.8],[34,-85],[27,-94],[16,-104],[16,-130],[16,-138]],
 [[16,-104],[8,-106],[-5,-111],[-24,-111]],
 [[-24,-111],[-24,-107]]
] as const
export const coastDescent={x:16,half:1.9,top:-138,end:-155,topY:6.9,bottomY:.55} as const
export const parkTables=[[-29,-115],[-15,-115]] as const
export const parkBenches=[[-32,-105],[-12,-105],[-31,-120],[-12,-120]] as const
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
const ease=(n:number)=>{const t=clamp(n);return t*t*(3-2*t)}
export const descentY=(z:number)=>coastDescent.topY+(coastDescent.bottomY-coastDescent.topY)*clamp((coastDescent.top-z)/(coastDescent.top-coastDescent.end))
export function descentShape(x:number,z:number,h:number){
 const {x:cx,half,top,end}=coastDescent
 if(z>top||z<end-2.5)return h
 const weight=(1-ease((Math.abs(x-cx)-half-1.5)/2.2))*(1-ease((end-z)/2.5))
 return h+(descentY(z)/2.8-h)*weight
}
export function descentGround(x:number,z:number):number|null|undefined{
 const {x:cx,half,top,end}=coastDescent,side=Math.abs(x-cx)
 if(z>top||z<end-2.5||side>half+.55)return undefined
 return side<half&&z>=end?descentY(z):null
}
export const descentRailGap=(x:number,z:number)=>z< -142&&Math.abs(x-coastDescent.x)<coastDescent.half+2.2
export function parkBlocked(x:number,z:number){
 return parkTables.some(([a,b])=>Math.abs(x-a)<1.55&&Math.abs(z-b)<1.35)||
  parkBenches.some(([a,b])=>Math.abs(x-a)<1.05&&Math.abs(z-b)<.55)
}
export function parkReserved(x:number,z:number,margin=0){
 const {x:cx,top,end,half}=coastDescent
 return Math.abs(x-cx)<half+4.2+margin&&z<=top+margin&&z>=end-2.5-margin||
  x>=-34-margin&&x<=-9+margin&&z>=-121-margin&&z<=-103+margin
}
