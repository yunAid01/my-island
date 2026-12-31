// The sea round 꾸익섬 has an end one can feel: past the outline of the islands
// a boat slows down, and a little further on it turns round by itself.
type Point=readonly [x:number,z:number]
/** Round the outermost beaches, drawn in where the bays open to the sea. */
const coast:readonly Point[]=[[-286,-104],[-262,-140],[-170,-152],[-90,-206],[-24,-212],[178,-212],[236,-158],[294,-116],[298,96],[284,160],[270,168],[190,170],[110,166],[4,202],[-44,202],[-130,174],[-200,182],[-258,192],[-282,178]]
/** Metres outside the outline: a boat slows from `slow`, comes about at `turn`, is let go at `calm`; nothing floats past `end`. */
export const farWater={slow:1,calm:3,turn:8,end:18} as const
export type Far={out:number,x:number,z:number}
/** How far outside a place lies (negative inside), and the way back in. */
export function farOut(x:number,z:number):Far{
 let least=Infinity,bx=0,bz=0,inside=false
 for(let i=0;i<coast.length;i++){
  const [ax,az]=coast[i]!,[cx,cz]=coast[(i+1)%coast.length]!,ux=cx-ax,uz=cz-az
  if(az>z!==cz>z&&x<ax+ux*(z-az)/uz)inside=!inside
  const k=Math.max(0,Math.min(1,((x-ax)*ux+(z-az)*uz)/(ux*ux+uz*uz))),px=ax+ux*k-x,pz=az+uz*k-z,d=Math.hypot(px,pz)
  if(d<least){least=d;bx=px;bz=pz}
 }
 const s=(inside?-1:1)/(least||1)
 return {out:inside?-least:least,x:bx*s,z:bz*s}
}
export type Helm={x:number,z:number,back:boolean}
/** What the stick is worth out here. Once a boat comes about, it stays on its way home until it is well inside again. */
export function homeward(at:{x:number,z:number,yaw:number,speed:number,back?:boolean},dx:number,dz:number):Helm{
 const f=farOut(at.x,at.z)
 if(f.out<farWater.slow)return {x:dx,z:dz,back:false}
 const faces=Math.sin(at.yaw)*f.x+Math.cos(at.yaw)*f.z
 // Let go early where a beach is in the way, and never fight a stick that asks for no more sea.
 const back=at.back?f.out>farWater.calm&&!(faces>.5&&at.speed<.8):f.out>farWater.turn
 const away=-(dx*f.x+dz*f.z)
 if(back&&away>-.05)return {x:f.x*.75,z:f.z*.75,back}
 const ease=away>0?1-.55*Math.min(1,(f.out-farWater.slow)/(farWater.turn-farWater.slow)):1
 return {x:dx*ease,z:dz*ease,back}
}
