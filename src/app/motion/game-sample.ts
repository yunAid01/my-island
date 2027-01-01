import { petStride } from '../../world/pets/pet-looks.ts'
import type { Game } from '../../world/social/game-pose.ts'
import { dashWinner,dashClaimKey,observedTags,ownerOf,petAt,type Follower,type Player } from '../../world/social/pet-dash.ts'
import { enabled } from '../../render/pets/toy-hammer.ts'
import type { islandGames } from './island-games.ts'
export function gameSample(ctx:Parameters<typeof islandGames>[0],local:(Game|undefined)[],people:Player[],pets:Follower[],tagged:Set<string>,time:()=>number){
 const {actors,active}=ctx
 function pet(slot:number){
  const id=petAt(slot),owner=ownerOf(slot)
  if(!id)return
  const root=id==='siru'||(owner>>1)!==(active()>>1)?ctx.extraFollowers.pet(slot):
   ctx.companions.model(owner%2 as 0|1,id).root
  return root?.visible&&!ctx.school.staying(root)?root:undefined
 }
 function sample(){
  people.length=pets.length=0
  for(const [role,actor] of actors.entries()){
   if(ctx.get&&role!==active()){
    const peer=ctx.get(role)
    if(peer?.zone==='home')people.push(peer)
   }else if(actor.root.visible){
    const seat=role%2 as 0|1,{x,y,z}=actor.root.position
    people.push({role,x,y,z,yaw:actor.root.rotation?.y??0,action:ctx.fun.packet(0,seat).action||(ctx.busy(seat)?'busy':''),tool:ctx.tool(seat),game:local[role],
     hammerOff:enabled(role)?undefined:true,rail:ctx.riding(seat)?true:undefined,...ctx.school.packet(seat)})
   }
  }
  for(const p of people){
   for(let slot=p.role*petStride;slot<(p.role+1)*petStride;slot++){
    const root=pet(slot)
    if(!root)continue
    // At play only the displayed place moves; go by where the pet is seen.
    const {x,y,z}=root.position,seen=root.matrixAutoUpdate===false?root.matrix.elements:undefined
    pets.push({slot,x:seen?.[12]??x,y,z:seen?.[14]??z})
   }
  }
 }
 // A verified tag stays acknowledged while that exact carrier packet remains
 // current. Falling out of range during the acknowledgement cannot resurrect
 // the carried visual; remove the token when the carrier stops advertising it.
 function observeTags(){
  const advertised=new Set(people.flatMap(p=>p.game?.kind==='dash'?[dashClaimKey(p.game.slot,p.role,p.game.until)]:[]))
  for(const key of tagged)if(!advertised.has(key))tagged.delete(key)
  for(const key of observedTags(people,time()))tagged.add(key)
 }
 function winner(slot:number){
  const p=dashWinner(slot,people,time())
  return p?.game?.kind==='dash'&&tagged.has(dashClaimKey(slot,p.role,p.game.until))?undefined:p
 }
 return {pet,sample,observeTags,winner}
}
