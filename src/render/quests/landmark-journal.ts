import {landmarkEpisodes,readLandmarkJournal,type LandmarkEpisode} from '../../world/quests/landmark-episodes.ts'
import {islandStorage,storageKey} from '../online/island-storage.ts'
import type {Region} from '../../world/land/terrain.ts'
// Device-local, world/seat-scoped only. No existing quest or profile fields
// are overwritten; a future synced journal needs its own compatible migration.
export function landmarkJournal(active:()=>number,storage=islandStorage){
 const cache=new Map<string,Region[]>(),failed=new Set<string>(),finals=new Map<string,boolean>()
 const key=(seat:number)=>'kkuik.landmarks.v1.'+seat
 function read(){
  const seat=active(),scope=storageKey(key(seat))
  if(!cache.has(scope)){
   try{cache.set(scope,readLandmarkJournal(storage.getItem(key(seat))))}catch{cache.set(scope,[]);failed.add(scope)}
  }
  return cache.get(scope)!
 }
 function discover(episode:LandmarkEpisode){
  const seat=active(),scope=storageKey(key(seat)),items=read()
  if(!Object.hasOwn(landmarkEpisodes,episode.id))return false
  const fresh=!items.includes(episode.id)
  if(!fresh&&!failed.has(scope))return false
  if(fresh)items.push(episode.id)
  try{storage.setItem(key(seat),JSON.stringify(items));failed.delete(scope)}catch{failed.add(scope)}
  return fresh
 }
 const finalKey=(seat:number)=>'kkuik.landmark-finale.v1.'+seat
 function finalSeen(){
  const key=finalKey(active()),scope=storageKey(key)
  if(!finals.has(scope)){try{finals.set(scope,storage.getItem(key)==='1')}catch{finals.set(scope,false)}}
  return finals.get(scope)!
 }
 function revealFinal(){
  const key=finalKey(active()),scope=storageKey(key)
  if(finalSeen())return false
  finals.set(scope,true)
  try{storage.setItem(key,'1')}catch{failed.add(storageKey(key.replace('landmark-finale','landmarks')))}
  return true
 }
 return {read,discover,finalSeen,revealFinal,temporary:()=>failed.has(storageKey(key(active())))}
}
