import {eased as smooth} from '../../world/smooth.ts'
// Between two pieces of work everybody behind a counter does something of their
// own: a stretch, a yawn, a hummed tune. Each shift is a different mixture.
type Break={left:number,right:number,leftZ:number,rightZ:number,pitch:number,yaw:number,roll:number,lean:number}
const {sin,abs,floor}=Math
const still:Break={left:-.12,right:-.12,leftZ:-.16,rightZ:.16,pitch:0,yaw:0,roll:0,lean:0}
export const breaks:readonly ((k:number)=>Partial<Break>)[]=[
 k=>({left:-.2,right:-.2,leftZ:-2.55-.1*sin(k*2),rightZ:2.55+.1*sin(k*2),pitch:-.16,lean:.07*sin(k*1.6)}),
 k=>({right:-1.95,rightZ:-.28,pitch:-.14+.1*sin(k*1.1),roll:.08}),
 k=>({leftZ:-.55-.2*sin(k*4),rightZ:.55-.2*sin(k*4),roll:.13*sin(k*2),lean:.06*sin(k*2)}),
 k=>({right:-1.75,rightZ:-.1,yaw:.5*sin(k*.9),pitch:-.05}),
 k=>({left:-1.05,right:-1.15-.12*abs(sin(k*3.4)),leftZ:.12,rightZ:-.2,pitch:.24}),
 k=>({left:-1.2,right:-1.2,leftZ:.16-.18*abs(sin(k*6)),rightZ:-.16+.18*abs(sin(k*6)),pitch:.06*sin(k*6)}),
 k=>({right:-1.1+.2*sin(k*5),rightZ:.5+.42*sin(k*2.5),pitch:.18,yaw:.24*sin(k*2.5),lean:.035*sin(k*2.5)}),
 k=>({pitch:.1+.2*(k*.3%1),roll:.1,lean:.02*sin(k)}),
 k=>({left:-.3-.9*abs(sin(k*2.2)),right:-.3-.9*abs(sin(k*2.2+1.6)),leftZ:-.4,rightZ:.4,roll:.07*sin(k*2.2),lean:.05*sin(k*2.2)}),
 k=>({leftZ:-.62,rightZ:.62,left:.18,right:.18,yaw:.42*sin(k*.7),pitch:-.06})
]
const spell=17,long=6.4
const mix=(n:number)=>{let h=Math.imul(n^n>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return (h^h>>>16)>>>0}
/** What this person is up to besides the job, and how far they are into it. */
export function littleBreak(seed:number,t:number):{gain:number,pose:Break}{
 const own=t+seed*5.3,turn=floor(own/spell),h=mix(turn*131+floor(seed*97)+7),age=own-turn*spell-1-h%80/10
 const gain=h%5===0?0:smooth(age/.9)*(1-smooth((age-long+.9)/.9))
 return {gain,pose:gain?{...still,...breaks[(h>>>8)%breaks.length]!(t+seed)}:still}
}
