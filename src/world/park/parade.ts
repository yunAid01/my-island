import {onPier,type Port} from '../harbor/harbor.ts'
type Point={x:number,z:number}
export type Conversation={point:Point,view:Point,groupShot:boolean,performance?:boolean}
export type Floor=(x:number,z:number)=>number|null
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
// Deep Island has walkable seabed several metres below the pier.
// A valid endpoint alone does not make a sidestep safe.
function canSpread(from:Point,dx:number,dz:number,floor:Floor,port?:Port){
 // On ice and squirrel islands a walkable bank can sit right beside the planks.
 if(port&&onPier(port,from.x,from.z))return false
 let y=floor(from.x,from.z)
 if(y===null)return false
 const n=Math.ceil(Math.hypot(dx,dz)/.8)
 for(let i=1;i<=n;i++){
  const h=floor(from.x+dx*i/n,from.z+dz*i/n)
  if(h===null||Math.abs(h-y)>.55)return false
  y=h
 }
 return true
}

// Across and depth in camera space, away from the centre of the conversation.
const pairSpots=[[1.03,-.77],[.51,1.05]] as const
const trioSpots=[[.65,.98],pairSpots[0],[.55,-1.92]] as const
const quartetSpots=[...trioSpots,[1.82,1.73]] as const
const danceSpots=[[.98,1.55],[1.97,-.2],[3.13,1.21],[2.15,2.05]] as const

// Sample the owner's accepted steps by distance so corners survive a speed change.
export function trail(side:number,count:2|3|4=2){
 let region='',path:Point[]=[]
 const spots=count===2?pairSpots:quartetSpots
 const team=Array.from({length:count},()=>({x:0,y:0,z:0,yaw:0,distance:0}))
 const samples=10*(count+1)
 // Keep enough accepted steps to place the last follower at a slow walk.
 const step=.055,history=Math.ceil((1.35+(count-1)*1.14)/step)+2
 return (owner:Point,key:string,dt:number,floor:Floor,shot?:Conversation,port?:Port)=>{
  const reset=region!==key||!path.length||gap(path[0]!,owner)>4
  if(reset){
   region=key
   path=[{x:owner.x,z:owner.z}]
   // Spread out on the plaza. At a dock the safe direction is inland.
   // The view is angled from the right. The left-hand row starts
   // nearly level with its owner so the closest face stays in view.
   const dx=side<0?-.1:.087,dz=side<0?-.012:-.058
   const spread=canSpread(owner,samples*dx,samples*dz,floor,port)
   for(let i=1;i<=samples;i++){
    const x=owner.x+(spread?i*dx:0),z=owner.z+i*(spread?dz:-.1)
    path.push(floor(x,z)!==null?{x,z}:{x:owner.x,z})
   }
  }else if(gap(path[0]!,owner)>step){
   path.unshift({x:owner.x,z:owner.z})
   path.length=Math.min(history,path.length)
  }
  team.forEach((p,i)=>{
   let remaining=1.35+i*1.14
   let target=path[0]!
   for(const q of path.slice(1)){
    const d=gap(q,target)
    if(d>remaining){
     const f=remaining/d
     const x=target.x+(q.x-target.x)*f,z=target.z+(q.z-target.z)*f
     if(floor(x,z)!==null)target={x,z}
     break
    }
    remaining-=d
    target=q
   }
   // Leave the silhouette of the owner clear in the fixed front camera.
   const dz=Math.abs(owner.z-target.z)
   const width=Math.max(0,1-1.6*Math.abs(owner.x-target.x)/Math.max(.01,dz))
   const hidden=side<0&&target.z<owner.z
   const offset=side*(hidden?1.56+i*1.2:1.15+i*.94)*width
   const forward=hidden?dz*.54*width:0
   if(offset&&canSpread(target,offset,forward,floor,port)){
    target={x:target.x+offset,z:target.z+forward}
   }
   // Leave the trail intact for the walk back after the conversation.
   if(shot){
    const {x,z}=shot.groupShot?{x:0,z:1}:shot.view
    const outer=Math.sign((owner.x-shot.point.x)*z-(owner.z-shot.point.z)*x)||side
    // The third spot can be outside the walkable area. If the
    // group is smaller, use its next free spot rather than hiding a pet.
    const marks=shot.performance?danceSpots:spots
    for(let j=i;j<marks.length;j++){
     if(j!==i&&j<count)continue
     const [across,depth]=marks[j]!,offset=outer*across
     const spot={x:owner.x+offset*z+depth*x,z:owner.z-offset*x+depth*z}
     if(floor(spot.x,spot.z)!==null){target=spot;break}
    }
   }
   const avoid=(q:Point,r:number)=>{
    const d=gap(target,q)
    if(d>=r)return
    const x=q.x+(d>.05?(target.x-q.x)/d:side)*r
    const z=q.z+(d>.05?(target.z-q.z)/d:0)*r
    if(floor(x,z)!==null)target={x,z}
   }
   for(let j=0;j<i;j++)avoid(team[j]!,1)
   avoid(owner,1.12)
   const d=gap(p,target)
   // An ordinary run, and faster the further behind: a car or a train outruns eight metres a second.
   const f=reset?1:Math.min(1-Math.exp(-dt*12),dt*(shot?8:Math.max(8,(d-3.5)*7))/Math.max(d,.001))
   const x=p.x+(target.x-p.x)*f,z=p.z+(target.z-p.z)*f
   const y=floor(x,z)
   p.distance=0
   if(reset)p.yaw=0
   if(y===null){
    if(shot&&!reset)return
    // Recover at a previously walked point if smoothing cuts a forbidden corner.
    if(floor(target.x,target.z)!==null)Object.assign(p,target,{y:floor(target.x,target.z)!})
    else Object.assign(p,{x:owner.x,z:owner.z,y:floor(owner.x,owner.z)??0})
    return
   }
   p.distance=reset?0:d*f
   if(p.distance>.002||shot){
    const face=shot&&d<.3?Math.atan2(shot.point.x-x,shot.point.z-z):Math.atan2(x-p.x,z-p.z)
    const turn=face-p.yaw
    p.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*15))
   }
   Object.assign(p,{x,y,z})
  })
  return team
 }
}
