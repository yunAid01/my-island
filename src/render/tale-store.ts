import {islandStorage} from './island-storage.ts'
import {hear,readTale,type Clue} from '../world/island-tale.ts'

export function taleStore(active:()=>number,storage=islandStorage){
 const notes=new Map<number,ReturnType<typeof readTale>>()
 const unsaved=new Set<number>()
 const key=(seat:number)=>'kkuik.tales.v1.'+seat
 function read(){
  const seat=active()
  if(!notes.has(seat)){
   let raw=null
   try{raw=storage.getItem(key(seat))}catch{unsaved.add(seat)}
   notes.set(seat,readTale(raw))
  }
  return notes.get(seat)!
 }
 function listen(clue:Clue){
  const seat=active(),next=hear(read(),clue)
  notes.set(seat,next)
  try{
   storage.setItem(key(seat),JSON.stringify(next))
   unsaved.delete(seat)
  }catch{unsaved.add(seat)}
 }
 return {read,listen,temporary:()=>unsaved.has(active())}
}
