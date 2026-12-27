import {duskLevel} from '../render/window-glow.ts'
import {payChime} from '../render/music/chime.ts'
import {islandMusic} from '../render/music/player.ts'
import {musicOn} from '../render/music/music-setting.ts'
import {shoreLevel} from '../world/shore-level.ts'
import {surfSound} from '../render/surf-sound.ts'
import {roomMuted} from '../render/room-sound.ts'
import {menuSound} from '../render/ui-feel.ts'
import {purseWatch} from '../world/music/purse.ts'
import type {Place} from '../world/music/scores.ts'
// Runs on its own slow clock: rooms and rides draw their own frames, and the
// music should not care which of them is on the screen.
export function islandAudio(ctx:{purse:()=>{miles:number},place:()=>Place,indoors:()=>boolean,position:()=>{x:number,z:number},seed:()=>number,away:()=>boolean}){
 const music=islandMusic(),spent=purseWatch(ctx.purse),surf=surfSound()
 let last:{place:Place,seed:number,x:number,z:number,level:number}|undefined
 document.addEventListener('visibilitychange',()=>{if(document.hidden)surf(0)})
 const touched=()=>navigator.userActivation?.hasBeenActive!==false
 setInterval(()=>{
  if(spent()&&menuSound()&&touched())payChime()
  if(!touched())return
  const place=ctx.place(),indoors=ctx.indoors(),on=!roomMuted()&&!document.hidden
  music.tick({place,night:duskLevel.value,indoors,on:musicOn()&&on})
  if(!on||!menuSound()||indoors||ctx.away()||place==='park'||place==='city')return surf(0)
  const {x,z}=ctx.position(),seed=ctx.seed()
  if(!last||last.place!==place||last.seed!==seed||Math.hypot(x-last.x,z-last.z)>.5){
   last={place,seed,x,z,level:shoreLevel(place,seed,x,z)}
  }
  surf(last.level)
 },160)
}
