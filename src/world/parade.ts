type Point={x:number,z:number}
type Conversation={point:Point,view:Point,groupShot:boolean}
type Floor=(x:number,z:number)=>number|null
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)

// Sample the owner's accepted steps by distance so corners survive a speed change.
export function trail(side:number){
 let region='',path:Point[]=[]
 const pair=[0,1].map(()=>({x:0,y:0,z:0,yaw:0,distance:0}))
 return (owner:Point,key:string,dt:number,floor:Floor,shot?:Conversation)=>{
  const reset=region!==key||!path.length||gap(path[0]!,owner)>4
  if(reset){
   region=key
   path=[{x:owner.x,z:owner.z}]
   // Spread out on the plaza. At a dock the safe direction is inland.
   const spread=floor(owner.x+side*2.61,owner.z-1.74)!==null
   for(let i=1;i<=30;i++){
    const x=owner.x+(spread?side*i*.087:0),z=owner.z-i*(spread?.058:.1)
    path.push(floor(x,z)!==null?{x,z}:{x:owner.x,z})
   }
  }else if(gap(path[0]!,owner)>.055){
   path.unshift({x:owner.x,z:owner.z})
   path.length=Math.min(70,path.length)
  }
  pair.forEach((p,i)=>{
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
   const offset=side*(1.15+i*.94)*width
   if(offset && [.33,.67,1].every(f=>floor(target.x+offset*f,target.z)!==null)){
    target={x:target.x+offset,z:target.z}
   }
   // Stagger the pair on the outer shoulder in camera space. The owner's
   // actual trail stays intact for the walk back after the conversation.
   if(shot){
    const {x,z}=shot.groupShot?{x:0,z:1}:shot.view
    const outer=Math.sign((owner.x-shot.point.x)*z-(owner.z-shot.point.z)*x)||side
    const offset=outer*(i?.51:1.03),depth=i?1.05:-.77
    const spot={x:owner.x+offset*z+depth*x,z:owner.z-offset*x+depth*z}
    if(floor(spot.x,spot.z)!==null)target=spot
   }
   const avoid=(q:Point,r:number)=>{
    const d=gap(target,q)
    if(d>=r)return
    const x=q.x+(d>.05?(target.x-q.x)/d:side)*r
    const z=q.z+(d>.05?(target.z-q.z)/d:0)*r
    if(floor(x,z)!==null)target={x,z}
   }
   if(i)avoid(pair[0]!,1)
   avoid(owner,1.12)
   const d=gap(p,target)
   const f=reset?1:Math.min(1-Math.exp(-dt*12),dt*8/Math.max(d,.001))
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
  return pair
 }
}
