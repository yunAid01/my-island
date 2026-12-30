// A soft toy hammer for rides where you only sit and watch. The swing travels
// inside the shared ride packet, so everybody aboard sees the same tap.
export type RideBonk={to:number,at:number}
// Past this the hammer could not honestly touch anyone, even stretched out.
export const bonkReach=2.7,bonkRest=1.25,bonkSeconds=2.2
export const bonkRides=new Set(['ship','carousel','coaster','tower'])
export function validBonk(v:unknown,sender:number,members:readonly number[]):v is RideBonk{
 if(!v||typeof v!=='object')return false
 const b=v as RideBonk
 return Object.keys(b).length===2&&Number.isInteger(b.to)&&b.to!==sender&&members.includes(b.to)&&
  Number.isSafeInteger(b.at)&&b.at>=0&&b.at<=600000
}
const smooth=(x:number,a:number,b:number)=>{const u=Math.min(1,Math.max(0,(x-a)/(b-a)));return u*u*(3-2*u)}
// Wind up, snap down, bounce off and fold away. `squash` is the soft dent in
// the hair, `daze` the stars that circle after it.
export function bonkMotion(age:number){
 if(age<0||age>=bonkSeconds)return {show:0,wind:0,strike:0,squash:0,daze:0}
 const down=smooth(age,.3,.44),since=age-.42
 return {
  show:smooth(age,0,.1)*(1-smooth(age,.85,1.05)),
  wind:smooth(age,0,.28)*(1-down),
  strike:down*(1-.45*smooth(age,.46,.6))*(1-smooth(age,.7,1)),
  squash:since<=0?0:Math.exp(-since*6.5)*Math.cos(since*17)*(1-smooth(age,1.2,1.6)),
  daze:smooth(age,.44,.6)*(1-smooth(age,1.7,bonkSeconds))
 }
}
type Seat={x:number,y:number,z:number}
/** Whom the hammer goes to: the one you look at if there is one, else the nearest within reach. */
export function bonkTarget(me:Seat,others:readonly (Seat&{role:number})[],view?:Seat){
 let best:number|undefined,score=Infinity
 for(const o of others){
  const x=o.x-me.x,y=o.y-me.y,z=o.z-me.z,d=Math.hypot(x,y,z)
  if(d>bonkReach||d<.01)continue
  const facing=view?(x*view.x+y*view.y+z*view.z)/d:0,s=d-2.4*Math.max(0,facing)
  if(s<score){score=s;best=o.role}
 }
 return best
}
