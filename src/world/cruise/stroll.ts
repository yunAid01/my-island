import {walkingGround} from '../travel/journey.ts'
import {pier} from './pier.ts'
import {quay,quayBenchWide,quayBenchX,quayBenchZ} from './quay.ts'
import {boardingSpot,sunDeck} from './route.ts'
import {benchLong,type Port} from './timetable.ts'

// Where feet may go while one waits for a ship or sails: the high pier of
// 언덕항구, the end of the front pier with its waiting stage, and the open deck.
// The harbours are in world metres, the deck in the ship's own frame.
export type Ground=Port|'deck'
export type Foot={x:number,z:number}
const body=.3,{hypot,abs}=Math
type Block=readonly [x:number,z:number,halfX:number,halfZ:number]
type Post=readonly [x:number,z:number,r:number]
const free=(x:number,z:number,blocks:readonly Block[],posts:readonly Post[],own=body)=>
 !blocks.some(b=>abs(x-b[0])<b[2]+own&&abs(z-b[1])<b[3]+own)&&!posts.some(p=>hypot(x-p[0],z-p[1])<p[2]+own)

// The pier, measured along the finger (a, westward) and across it (b, north).
export const hillSite={x:-50,z:-100} as const
const across=(z:number)=>hillSite.z-pier.head.u-z,along=(x:number)=>hillSite.x-x
const seats:readonly Block[]=[[16.4,.2,.85,.3],[18.4,.2,.85,.3],[14.4,.2,.85,.3],[23.1,-1.47,.85,.3],[33.3,-1.47,.85,.3],[41.3,1.47,.85,.3],[19.48,-1.35,.88,.3],[25.48,.9,.38,.9]]
const things:readonly Post[]=[[20.3,1.55,.38],[31.3,1.55,.38],[39.3,-1.55,.38],[47.3,1.5,.38],
 ...[10.8,17.3,29.3,37.3,45.3].flatMap(a=>[-1,1].flatMap(s=>[[a,s*1.62,.23],[a+.55,s*1.58,.2]] as const)),
 ...[10.2,18.8,27.4,36,44.6].flatMap(a=>[-1,1].map(s=>[a,s*2.1,.2] as const))]
function onPier(x:number,z:number){
 const a=along(x),b=across(z),{crown,trunk}=pier,c=a+crown.v,u=pier.head.u+b
 if(hypot(b,c)<3.05)return true
 if(abs(c)<.78&&u>54&&u<59)return true
 if(abs(b)<.78&&a>2&&a<8)return true
 if(abs(c)<trunk.half-.6&&u>10.7&&u<56.2)return true
 return abs(b)<1.75&&a>7.2&&a<50.2&&free(a,b,seats,things)
}
// The stage beside the front pier is no ordinary ground; the pier itself is.
/** Walking further inland than this ends the waiting. */
export const waitEnds=133.2
function onQuay(x:number,z:number){
 if(z<waitEnds-.5)return false
 if(x>-1.9&&walkingGround('home',0,x,z)!==null)return true
 return x>quay.left+.5&&x<=.2&&z>quay.back+.4&&z<quay.front-.4&&free(x,z,[[quayBenchX,quayBenchZ-.03,quayBenchWide/2,.36]],[[quay.left+.3,140.05,.24],[quay.right-.32,140.05,.24],[-2.17,142.1,.12]],.26)
}
const benches:readonly Block[]=[[1.16,-12.7,.46,benchLong[0]/2],[1.16,-8.7,.46,benchLong[1]/2]]
export const planters=[[2.7,-14],[.9,-5.3],[2.85,-7],[-2.95,-7.4],[-2.7,-14.3]] as const
const deckPosts:readonly Post[]=[[-1.75,-13,1.3],[-1.75,-9.4,1.3],[-1.3,-5.95,1.1],...planters.map(([x,z])=>[x,z,.36] as const),
 ...[-3.05,3.05].flatMap(x=>[-14.1,-8.4].map(z=>[x,z,.06] as const)),...[1.72,-1.72].flatMap(x=>[3.05,-1.75].map(z=>[x,z,.28] as const)),[0,-14.95,.08]]
const funnels:readonly Block[]=[[0,1.7,1.26,1.76],[0,-3.1,1.26,1.76]]
function onDeck(x:number,z:number){
 const {z0,z1,half}=sunDeck,mid=(z0+z1)/2,l=(z1-z0)/2-.44
 // The same rounded outline as the railing, a body's width inside it.
 if((abs(x)/(half-.44))**(2/.34)+(abs(z-mid)/l)**(2/.3)>1||z>4.15)return false
 // Beside the funnels the lifeboats' davits stand along the edge.
 return !(z>-6.4&&abs(x)>2.72)&&free(x,z,benches,deckPosts)&&free(x,z,funnels,[])
}
export const clearOn=(ground:Ground,x:number,z:number)=>ground==='deck'?onDeck(x,z):ground==='hill'?onPier(x,z):onQuay(x,z)
/** One step; along a wall or a rail one slides instead of sticking. */
export function step(ground:Ground,p:Foot,dx:number,dz:number):Foot{
 let {x,z}=p
 if(clearOn(ground,x+dx,z))x+=dx
 if(clearOn(ground,x,z+dz))z+=dz
 return {x,z}
}
/** The last place on the pier before the way aboard. */
export const dock=(port:Port):Foot=>port==='hill'?{x:hillSite.x+pier.gate.v,z:hillSite.z-pier.head.u-1.7}:{x:.1,z:141.8}
export type Rung={x:number,y:number,z:number}
/** Over the gangway onto the terrace, or up the ladder along the hull. */
export const crossing=(port:Port):readonly Rung[]=>port==='hill'?
 [{x:-72.1,y:7.26,z:-162.4},{x:-72.1,y:7.26,z:-164.05},{x:-72.1,y:6.96,z:-164.5}]:
 [{x:.1,y:-.44,z:142.7},{x:-.45,y:-.4,z:142.9},{x:-4.1,y:1.75,z:142.9},{x:-4.65,y:1.9,z:142.95}]
/** Where each friend stops on the terrace, clear of the gate and of each other. */
const insides:readonly Foot[]=[{x:0,z:-7.7},{x:1.4,z:-6.5},{x:0,z:-14.2},{x:-.1,z:-11.2},{x:0,z:-9.5}]
export const inside=(role:number)=>insides[role]??insides[4]!
/** Where the gangway of 언덕항구 ends on the deck. */
export const aboardAt={x:-164.5+167.2,z:boardingSpot}
const cell=.2,near=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]] as const
const sees=(g:Ground,a:Foot,b:Foot)=>{const n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/.1);for(let i=1;i<n;i++)if(!clearOn(g,a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true}
/** A way round the benches and flower tubs, as few straight lines as it takes. */
export function route(ground:Ground,from:Foot,to:Foot):Foot[]{
 if(sees(ground,from,to))return [to]
 const at=(i:number,j:number)=>({x:from.x+i*cell,z:from.z+j*cell}),start='0,0',back=new Map<string,string>([[start,'']])
 const queue:(readonly [number,number])[]=[[0,0]];let end:string|undefined
 for(let n=0;n<queue.length&&end===undefined;n++){
  const [i,j]=queue[n]!,here=i+','+j
  for(const [u,v] of near){
   const k=(i+u)+','+(j+v);if(back.has(k))continue
   const p=at(i+u,j+v);if(!clearOn(ground,p.x,p.z)||!sees(ground,at(i,j),p))continue
   back.set(k,here);queue.push([i+u,j+v])
   if(hypot(p.x-to.x,p.z-to.z)<cell&&sees(ground,p,to)){end=k;break}
  }
 }
 const cells:Foot[]=[to];for(let k=end;k;k=back.get(k)){const [i,j]=k.split(',').map(Number) as [number,number];cells.unshift(at(i,j))}
 const way:Foot[]=[];let here:Foot=from,i=0
 while(i<cells.length){let far=i;for(let n=cells.length-1;n>i;n--)if(sees(ground,here,cells[n]!)){far=n;break}here=cells[far]!;way.push(here);i=far+1}
 return way
}
// What stands between the lens and somebody on the deck, by its height.
// A parasol falls off toward its edge, a funnel does not.
const tall=[[-1.75,-13,1.5,1.9,2.75,.6],[-1.75,-9.4,1.5,1.9,2.75,.6],[0,1.5,1.35,0,3.9,0],[0,-3.3,1.35,0,3.9,0]] as const
/** Is a passenger hidden from an eye that lies this way and rises so steeply? */
export function hiddenOnDeck(p:Foot,dx:number,dz:number,rise:number){
 for(let s=.2;s<6;s+=.2)for(const [x,z,r,low,high,fall] of tall){const h=1.15+rise*s,d=hypot(p.x+dx*s-x,p.z+dz*s-z);if(d<r&&h>low&&h<high-fall*d/r)return true}
 return false
}
