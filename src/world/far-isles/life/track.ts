// The running track of 대운동장, east and north: two straights joined by half
// circles. `s` runs along the third lane, counter-clockwise, in metres.
export const track={x:428,y:89,turn:.7507,half:41,radius:42.6} as const
export const lapLength=4*track.half+2*Math.PI*track.radius
export function lane(s:number,out=0){
 const {half,radius,turn}=track,long=2*half,bend=Math.PI*radius,r=radius+out
 let d=((s%lapLength)+lapLength)%lapLength,u:number,v:number,a:number
 if(d<long){u=-half+d;v=-r;a=0}
 else if((d-=long)<bend){a=d/radius;u=half+r*Math.sin(a);v=-r*Math.cos(a)}
 else if((d-=bend)<long){u=half-d;v=r;a=Math.PI}
 else{d-=long;a=Math.PI+d/radius;u=-half+r*Math.sin(a);v=-r*Math.cos(a)}
 const c=Math.cos(turn),n=Math.sin(turn)
 return {x:track.x+u*c-v*n,y:track.y+u*n+v*c,heading:a+turn}
}
/** How far along the lane a point is, and how far outside or inside it. */
export function along(x:number,y:number){
 const {half,radius,turn}=track,c=Math.cos(turn),n=Math.sin(turn),dx=x-track.x,dy=y-track.y,u=dx*c+dy*n,v=dy*c-dx*n,long=2*half,bend=Math.PI*radius
 if(Math.abs(u)<=half)return v<0?{s:u+half,out:-v-radius}:{s:long+bend+half-u,out:v-radius}
 const right=u>0,du=u-(right?half:-half),a=right?Math.atan2(du,-v):Math.atan2(-du,v)
 return {s:(right?long:2*long+bend)+a*radius,out:Math.hypot(du,v)-radius}
}
export const runners=['beomjin','taeyoung','seoyeon'] as const
export const paces=[
 {id:'jog',name:'수다 조깅',speed:6.1,laps:1,miles:60,line:'말하면서 뛸 수 있는 속도로 가자!'},
 {id:'run',name:'정기 러닝',speed:7.6,laps:2,miles:130,line:'오늘은 두 바퀴! 간격 잘 맞추고!'},
 {id:'race',name:'기록 도전',speed:9.1,laps:2,miles:240,line:'오늘은 안 봐준다. 따라올 수 있겠어?'}
] as const
/** Breath: running beside the pack keeps it up, falling behind or tearing ahead wears it down. */
export function breath(now:number,gap:number,dt:number){
 const off=Math.max(0,Math.abs(gap)-7)
 return Math.max(0,Math.min(1,now+dt*(off?-.045-off*.006:.05)))
}
