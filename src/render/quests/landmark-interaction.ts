import {landmarkEpisodeAt,type LandmarkEpisode} from '../../world/quests/landmark-episodes.ts'
import type {Region} from '../../world/land/terrain.ts'
type Point={x:number,z:number}
type Book={landmarkHeard:(episode:LandmarkEpisode)=>boolean,landmark:(episode:LandmarkEpisode)=>void,landmarkFinalReady?:()=>boolean}
// Revalidate the exact approach at activation, not only when the action
// button was drawn. Moving away or changing island invalidates stale offers.
export function landmarkOffer(id:Region,seed:number,position:()=>Point,valid:()=>boolean,book:Book){
 const episode=landmarkEpisodeAt(id,seed,position())
 if(!episode)return
 const finale=id==='home'&&!!book.landmarkFinalReady?.()
 if(id==='home'&&book.landmarkHeard(episode)&&!finale)return
 return {label:finale?'광장 나무 · 마지막 이야기 읽기':episode.name+(book.landmarkHeard(episode)?' · 이야기 다시 읽기':' · 명소 이야기 읽기'),run:()=>{
  if(valid()&&landmarkEpisodeAt(id,seed,position())?.id===episode.id)book.landmark(episode)
 }}
}
