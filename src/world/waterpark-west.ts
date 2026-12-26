// The seaward half of the waterpark: a drifting river round a splash island,
// and a tall helter-skelter that lands in the main pool. World metres.
const deckY=.28
const {cos,sin,PI}=Math
const smooth=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)}
type Rect={left:number,right:number,back:number,front:number}
export const lazyRiver={left:-41,right:-29,back:105.2,front:117.6,depth:.82} as const
export const splashIsland={left:-38.8,right:-31.2,back:107.4,front:115.4} as const
const within=(r:Rect,x:number,z:number)=>x>r.left&&x<r.right&&z>r.back&&z<r.front
export const inRiver=(x:number,z:number)=>within(lazyRiver,x,z)&&!within(splashIsland,x,z)
export function riverFloor(x:number,z:number){
 const r=lazyRiver,i=splashIsland
 const outer=Math.min(x-r.left,r.right-x,z-r.back,r.front-z)
 const inner=Math.hypot(Math.max(0,i.left-x,x-i.right),Math.max(0,i.back-z,z-i.front))
 return deckY-r.depth*smooth(Math.max(0,Math.min(outer,inner))/.82)
}
// The current runs one way round the island and turns at the corners.
export function riverFlow(x:number,z:number){
 if(!inRiver(x,z)||riverFloor(x,z)>deckY-.18)return {x:0,z:0}
 const i=splashIsland,cx=Math.max(i.left+1,Math.min(i.right-1,x)),cz=Math.max(i.back+1,Math.min(i.front-1,z))
 const dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz)||1
 return {x:-dz/d*.95,z:dx/d*.95}
}
// Where a floating ring sits after drifting `u` laps along the middle.
export function riverLane(u:number){
 const m=1.1,l=lazyRiver.left+m,r=lazyRiver.right-m,b=lazyRiver.back+m,f=lazyRiver.front-m,c=1.1
 const w=r-l-2*c,d=f-b-2*c,bend=PI*c/2,total=2*w+2*d+4*bend
 let s=((u%1)+1)%1*total
 const legs=[[r,b+c,0,1,d,r-c,f-c],[r-c,f,-1,0,w,l+c,f-c],[l,f-c,0,-1,d,l+c,b+c],[l+c,b,1,0,w,r-c,b+c]] as const
 for(const [n,[x,z,vx,vz,length,ox,oz]] of legs.entries()){
  if(s<length)return {x:x+vx*s,z:z+vz*s}
  s-=length
  if(s<bend){const a=n*PI/2+s/c;return {x:ox+c*cos(a),z:oz+c*sin(a)}}
  s-=bend
 }
 return {x:r,z:b+c}
}
// Solid pieces: the bucket frame's legs, two mushrooms, and the tower.
export const splashTower={x:-35,z:111.4,w:1.55,d:1.3} as const
export const splashMushrooms=[{x:-37.3,z:109,r:1.05},{x:-32.7,z:114,r:.85}] as const
export const helter={x:-27.3,z:109.25,r:1.35,top:5.3} as const
export const helterLadder={x:helter.x,z:104.4} as const
export const westProps:readonly Rect[]=[
 ...[-1,1].flatMap(a=>[-1,1].map(b=>({left:splashTower.x+a*splashTower.w-.2,right:splashTower.x+a*splashTower.w+.2,back:splashTower.z+b*splashTower.d-.2,front:splashTower.z+b*splashTower.d+.2}))),
 ...splashMushrooms.map(m=>({left:m.x-.22,right:m.x+.22,back:m.z-.22,front:m.z+.22})),
 {left:helter.x-.5,right:helter.x+.5,back:104.75,front:108.3},
 {left:helter.x-.3,right:helter.x+.3,back:helter.z-.3,front:helter.z+.3}
]
// The bucket fills for ten seconds, tips, pours and swings back.
export const bucketCycle=12
export function bucketTilt(t:number){
 const p=((t%bucketCycle)+bucketCycle)%bucketCycle
 return p<9.6?0:p<10.2?smooth((p-9.6)/.6)*1.9:p<11.2?1.9:1.9*(1-smooth((p-11.2)/.8))
}
export const helterClimb=2.8,helterDuration=8.6
export function helterPoint(seconds:number){
 const t=Math.max(0,Math.min(helterDuration,seconds)),h=helter,start=h.z-h.r
 if(t<helterClimb){const u=t/helterClimb;return {x:h.x,z:helterLadder.z+(start-helterLadder.z)*u,y:deckY+h.top*u,yaw:0,climb:true}}
 // Two turns round the mast, then a straight run out over the pool.
 const turns=4*PI*h.r,run=4.5,total=turns+run,v=(t-helterClimb)/(helterDuration-helterClimb)
 const s=total*(.3*v+.7*v*v)
 const drop=(at:number)=>deckY+h.top-3.7*at/turns
 if(s<turns){const a=s/h.r;return {x:h.x+h.r*sin(a),z:h.z-h.r*cos(a),y:drop(s),yaw:Math.atan2(cos(a),sin(a)),climb:false}}
 const u=(s-turns)/run
 return {x:h.x+run*u,z:start,y:deckY+1.6*(1-u)**1.35-.93*smooth((u-.62)/.38),yaw:PI/2,climb:false}
}
