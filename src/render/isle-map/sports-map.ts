import {courtHalf,courts,sports} from '../../world/sports/courts.ts'
import {cupRound,groundWays} from '../../world/sports/ground-plan.ts'

const paint={tennis:'#5b86c9',hoops:'#e39256',futsal:'#8ccf77'} as const
/** The road of the sports ground and its three courts, as they lie. */
export function drawSportsMap(c:CanvasRenderingContext2D,{x,z,scale}:{x:(v:number)=>number,z:(v:number)=>number,scale:number},town:boolean,path:(points:readonly (readonly [number,number])[],ink:string,size:number)=>void){
 for(const {line} of groundWays)path(line.filter((_,i)=>i%6===0||i===line.length-1),'#efd49d',town?5:3)
 const last=groundWays.at(-1)!.line[0]!,cup:readonly (readonly [number,number])[]=[[cupRound.x-cupRound.r,cupRound.z],[cupRound.x,cupRound.z+1.4],last]
 path(cup,'#efd49d',town?5:3)
 for(const id of sports){
  const o=courts[id],h=courtHalf(o),w=h.x*2*scale,d=h.z*2*scale,u=x(o.x)-w/2,v=z(o.z)-d/2
  c.fillStyle=paint[id];c.fillRect(u,v,w,d);c.strokeStyle='#fff9de';c.lineWidth=.8;c.strokeRect(u,v,w,d)
  c.beginPath();if(id==='futsal'){c.moveTo(u+w/2,v);c.lineTo(u+w/2,v+d)}else{c.moveTo(u,v+d/2);c.lineTo(u+w,v+d/2)}
  c.stroke()
 }
}
