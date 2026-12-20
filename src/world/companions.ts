// Game-space companion navigation, independent of rendering and input.
export type PetKind='boksl'|'dragon'|'tiger'|'rose'|'cloud'|'amber'
type Point={x:number,z:number}
export type Leader=Point&{yaw:number}
export type Follower=Point&{y:number,yaw:number,moved:number}
export type PetSlot={kind:PetKind,owner:0|1,side:number,back:number}
type Floor=(x:number,z:number)=>number|null
export const companionParty:readonly PetSlot[]=[
 {kind:'boksl',owner:0,side:-1.12,back:1.55},
 {kind:'tiger',owner:0,side:-.28,back:2.65},
 {kind:'rose',owner:0,side:-1.9,back:2.65},
 {kind:'dragon',owner:1,side:1.12,back:1.55},
 {kind:'cloud',owner:1,side:.28,back:2.65},
 {kind:'amber',owner:1,side:1.9,back:2.65},
]
const offset=(leader:Leader,side:number,back:number)=>({
 x:leader.x+side*Math.cos(leader.yaw)-back*Math.sin(leader.yaw),
 z:leader.z-side*Math.sin(leader.yaw)-back*Math.cos(leader.yaw)
})
export function spawnFollower(leader:Leader,slot:PetSlot,floor:Floor):Follower|null{
 // At a new island the owner may be on a narrow pier or a small bridge.
 const offsets=[[slot.side,slot.back],[0,slot.back],[slot.side,-slot.back]]
 for(let r=1.2;r<=5.6;r+=.55)for(const a of [0,.65,-.65,1.3,-1.3,Math.PI,2.4,-2.4])
  offsets.push([r*Math.sin(a),r*Math.cos(a)])
 for(const [side,back] of offsets){
  const p=offset(leader,side!,back!),y=floor(p.x,p.z)
  if(y!==null)return {...p,y,yaw:leader.yaw,moved:0}
 }
 return null
}
export function stepFollower(pet:Follower,leader:Leader,slot:PetSlot,dt:number,floor:Floor):Follower{
 const target=offset(leader,slot.side,slot.back)
 // A formation may be off the edge of a dock. Aim for the owner's trail
 // instead, but keep enough space to avoid stepping into their feet.
 const ownerDistance=Math.hypot(leader.x-pet.x,leader.z-pet.z)
 const goal=floor(target.x,target.z)===null?leader:target
 const gap=goal===leader?.95:.22
 const dx=goal.x-pet.x,dz=goal.z-pet.z,distance=Math.hypot(dx,dz)
 const delta=Math.max(0,Math.min(.05,dt))
 if(distance<=gap||!delta)return {...pet,moved:0}
 const speed=Math.min(8.1,Math.max(2.3,ownerDistance*2.2))
 const stride=Math.min(distance-gap,delta*speed)
 const angle=Math.atan2(dx,dz)
 const sign=slot.side<0?-1:1
 // Test alternative headings to skirt small obstacles instead of walking
 // through them. The frame clamp prevents tunnelling during a slow frame.
 for(const deviation of [0,sign* .52,-sign*.52,sign*1.04,-sign*1.04,sign*1.57,-sign*1.57,sign*2.09,-sign*2.09]){
  const a=angle+deviation,x=pet.x+Math.sin(a)*stride,z=pet.z+Math.cos(a)*stride
  const y=floor(x,z)
  if(y===null||Math.abs(y-pet.y)>.65||floor((pet.x+x)/2,(pet.z+z)/2)===null)continue
  const turn=Math.atan2(Math.sin(a-pet.yaw),Math.cos(a-pet.yaw))
  const yaw=pet.yaw+Math.max(-delta*11,Math.min(delta*11,turn))
  return {x,y,z,yaw,moved:Math.hypot(x-pet.x,z-pet.z)}
 }
 return {...pet,moved:0}
}
