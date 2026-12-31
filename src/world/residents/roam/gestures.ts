import type {PlaceKind} from './places.ts'
import {dice} from './cast.ts'

// What a circle of friends does together. Mostly they talk in turn; in between
// one takes a photo, somebody dances, or they all look at the view.
export type Gesture='talk'|'hear'|'giggle'|'dance'|'clap'|'cheer'|'stretch'|'photo'|'pose'|'observe'|'journal'|'point'|'wave'|'splash'|'soak'
export const beat=4.2,scene=5*beat
type Show=(turn:number,n:number)=>Gesture
const all=(g:Gesture):Show=>()=>g,led=(lead:Gesture,rest:Gesture):Show=>turn=>turn?rest:lead
const shows:Record<PlaceKind|'soak',readonly Show[]>={
 green:[all('dance'),all('stretch'),led('photo','pose'),led('dance','clap'),led('point','observe'),led('journal','observe')],
 water:[led('point','observe'),led('photo','pose'),all('stretch'),led('photo','observe'),all('cheer')],
 view:[led('point','observe'),led('photo','pose'),all('cheer'),all('stretch'),all('observe')],
 square:[led('dance','clap'),all('dance'),led('photo','pose'),all('cheer'),led('journal','observe')],
 soak:[all('soak'),led('splash','giggle'),all('soak'),led('point','observe')]
}
const alone:Record<PlaceKind|'soak',readonly Gesture[]>={
 green:['observe','stretch','journal','photo','observe'],water:['observe','photo','stretch','journal','point'],view:['photo','observe','stretch','journal','observe'],
 square:['observe','stretch','photo','dance','journal'],soak:['soak','observe','soak','splash','soak']
}
/** `turn` is one's place among the `n` who are here; `speaker` the turn all others look at. */
export function gestureAt(place:string,kind:PlaceKind|'soak',seconds:number,turn:number,n:number):{gesture:Gesture,speaker?:number,outward?:boolean}{
 const t=seconds+dice(place)*97,block=Math.floor(t/scene),step=Math.floor(t/beat),roll=dice(place+'/'+block)
 if(n<2){const list=alone[kind];return {gesture:list[Math.floor(roll*list.length)]!,outward:true}}
 if(roll<.62){
  const speaker=Math.floor(dice(place+'/'+step)*n*.999),before=Math.floor(dice(place+'/'+(step-1))*n*.999),who=speaker===before?(speaker+1)%n:speaker
  return {gesture:turn===who?'talk':dice(place+'/'+step+'/'+turn)<.2?'giggle':'hear',speaker:who}
 }
 const list=shows[kind],lead=Math.floor(dice(place+'/lead/'+block)*n*.999),show=list[Math.floor(dice(place+'/show/'+block)*list.length*.999)]!,mine=(turn-lead+n)%n
 const gesture=show(mine,n),group=show(1,n)
 return {gesture,speaker:gesture==='pose'||gesture==='clap'?lead:undefined,outward:gesture==='observe'||gesture==='point'||group==='observe'&&gesture!=='photo'}
}
