import type {Place} from '../lane.ts'
import {depotLines} from './plan.ts'
import {bayPlace} from './course.ts'

// Where the drivers can stand and sit, and the ways between. Every platform has
// the same corners: the driver's own post, a place for a caller, his bench and the
// nose of his bus. West of the last bay, by the hall, there is room for all three
// and their caps. Metres of a bay: u to the left of its bus, v ahead.
type Corner='post'|'right'|'nose'|'hall'|'side'|'near'|'seat'|'front'|'gate'|'corner'|'outer'|'west'|'south'|'north'|'lawn'|'tail'
const corners:Record<Corner,readonly [number,number]>={
 post:[1.7,1.25],right:[2.6,2.35],nose:[.1,2.55],hall:[1.35,2.6],
 side:[1.25,.95],near:[1.3,.05],seat:[2.36,.05],
 front:[1.35,2.95],gate:[2.6,3.05],corner:[-1.5,3],outer:[-2.4,3.8],west:[-2.1,2.4],south:[-3.4,3.2],north:[-3.4,1.6],lawn:[-1.8,.1],tail:[-1.8,-1.8]
}
const links:readonly (readonly [Corner,Corner])[]=[
 ['post','hall'],['hall','front'],['hall','nose'],['front','gate'],['gate','right'],
 ['post','side'],['side','near'],['near','seat'],['lawn','tail']
]
/** A corner of the platform of a line. */
export type Node=`${Corner}${number}`
const apart=new Set<Corner>(['west','south','north'])
/** Those who stand here can talk together. */
export const circleOf=(n:Node)=>lineOf(n)+(apart.has(cornerOf(n))?10:0)
export const lineOf=(n:Node)=>Number(n.at(-1)),cornerOf=(n:Node)=>n.slice(0,-1) as Corner
export const benchLift=.4
export const lifted=(n:Node)=>cornerOf(n)==='seat'?benchLift:0
/** From the metres of a bay to the island's. */
export function atBay(line:number,{u,v}:{u:number,v:number}):Place{
 const p=bayPlace(line),s=Math.sin(p.yaw),c=Math.cos(p.yaw)
 return {...p,x:p.x+u*c+v*s,z:p.z-u*s+v*c}
}
export const spotOf=(n:Node):Place=>{const [u,v]=corners[cornerOf(n)];return atBay(lineOf(n),{u,v})}
let ways:Map<Node,Node[]>|undefined
function roads(){
 if(ways)return ways
 ways=new Map();const join=(a:Node,b:Node)=>{for(const [p,q] of [[a,b],[b,a]] as const)ways!.set(p,[...ways!.get(p)??[],q])}
 for(let line=0;line<4;line++)for(const [a,b] of links)join(`${a}${line}`,`${b}${line}`)
 // Before the nose of a bus one gets to the next platform.
 depotLines.slice(1).forEach((line,i)=>join(`front${depotLines[i]!}`,`gate${line}`))
 const last=depotLines.at(-1)!
 join(`front${last}`,`corner${last}`);join(`corner${last}`,`west${last}`);join(`corner${last}`,`outer${last}`);join(`outer${last}`,`south${last}`);join(`west${last}`,`north${last}`)
 return ways
}
/** The line whose bus stands where one crosses from one corner to the other. */
export const crossed=(a:Node,b:Node)=>lineOf(a)===lineOf(b)&&cornerOf(a)!=='corner'&&cornerOf(b)!=='corner'?undefined:cornerOf(a)==='front'?lineOf(a):cornerOf(b)==='front'?lineOf(b):undefined
const known=new Map<string,readonly Node[]>()
/** The corners on the shortest way, without the first; none if there is no way. */
export function wayBetween(from:Node,to:Node):readonly Node[]{
 const key=from+to,old=known.get(key);if(old)return old
 const best=new Map<Node,{l:number,by?:Node}>([[from,{l:0}]]),open=new Set<Node>([from]),length=(a:Node,b:Node)=>{const p=spotOf(a),q=spotOf(b);return Math.hypot(p.x-q.x,p.z-q.z)}
 while(open.size){
  const a=[...open].reduce((m,n)=>best.get(n)!.l<best.get(m)!.l?n:m);open.delete(a)
  for(const b of roads().get(a)??[]){const l=best.get(a)!.l+length(a,b);if(l<(best.get(b)?.l??Infinity)){best.set(b,{l,by:a});open.add(b)}}
 }
 const way:Node[]=[];for(let n:Node|undefined=best.has(to)?to:undefined;n&&n!==from;n=best.get(n)!.by)way.unshift(n)
 known.set(key,way);return way
}
