import {islandStorage} from '../online/island-storage.ts'
import {hear,readTale,type Clue} from '../../world/quests/island-tale.ts'
import {friendLine,readJourney,record,redeem,type Journey,type Activity} from '../../world/homes/lanterns.ts'
import type {Profile} from '../online/profile.ts'
import type {Region} from '../../world/land/terrain.ts'
import type {Settlement} from '../../world/land/settlement.ts'

export type Festival={profile:Profile|null,where:()=>Region,home:()=>Settlement,save:()=>void,celebrate:()=>void}
export function taleStore(active:()=>number,storage=islandStorage,ctx?:Festival){
 const notes=new Map<number,Journey>()
 const unsaved=new Set<number>()
 const key=(seat:number)=>'kkuik.lanterns.v1.'+seat
 function journey(){
  const seat=active()
  if(!notes.has(seat)){
   let legacy=null,data=ctx?.profile?.state.journey
   if(!data)try{
    legacy=storage.getItem('kkuik.tales.v1.'+seat)
    if(!ctx?.profile)data=JSON.parse(storage.getItem(key(seat))??'null')
   }catch{unsaved.add(seat)}
   notes.set(seat,readJourney(data,readTale(legacy)))
  }
  return notes.get(seat)!
 }
 function save(){
  const seat=active()
  if(ctx?.profile){
   ctx.profile.state.journey=journey()
   if(ctx.profile.change())unsaved.delete(seat)
   else unsaved.add(seat)
   return
  }
  try{
   storage.setItem(key(seat),JSON.stringify(journey()))
   unsaved.delete(seat)
  }catch{unsaved.add(seat)}
 }
 function listen(clue:Clue){
  if(ctx?.profile?.locked())return
  const j=journey()
  j.tale=hear(j.tale,clue)
  save()
 }
 function meet(id:string,event:Activity){
  const j=journey()
  if(!ctx?.profile?.locked()&&record(j,event,1,id))save()
  return friendLine(j,id)
 }
 function harvest(kind:Exclude<Parameters<typeof record>[1],Activity>,count:number){
  if(!ctx?.profile?.locked()&&record(journey(),kind,count))save()
 }
 function claim(step:number){
  if(!ctx||ctx.profile?.locked())return
  const j=journey()
  if(!ctx.profile)try{
   const raw=storage.getItem(key(active()))
   if(raw&&JSON.parse(raw).step!==step)return
  }catch{return}
  const stage=redeem(j,step,ctx.where())
  if(!stage)return
  const s=ctx.home()
  s.miles=Math.min(Number.MAX_SAFE_INTEGER,s.miles+stage.miles)
  save()
  if(!ctx.profile&&!unsaved.has(active()))ctx.save()
  ctx.celebrate()
  return stage
 }
 return {journey,meet,harvest,claim,read:()=>journey().tale,listen,temporary:()=>unsaved.has(active())}
}
