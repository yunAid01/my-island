import {duskLevel} from '../render/window-glow.ts'
import {payChime} from '../render/music/chime.ts'
import {islandMusic} from '../render/music/player.ts'
import {musicOn} from '../render/music/music-setting.ts'
import {roomMuted} from '../render/room-sound.ts'
import {menuSound} from '../render/ui-feel.ts'
import {purseWatch} from '../world/music/purse.ts'
import type {Place} from '../world/music/scores.ts'
// Runs on its own slow clock: rooms and rides draw their own frames, and the
// music should not care which of them is on the screen.
export function islandAudio(ctx:{purse:()=>{miles:number},place:()=>Place,indoors:()=>boolean}){
 const music=islandMusic(),spent=purseWatch(ctx.purse)
 const touched=()=>navigator.userActivation?.hasBeenActive!==false
 setInterval(()=>{
  if(spent()&&menuSound()&&touched())payChime()
  if(touched())music.tick({place:ctx.place(),night:duskLevel.value,indoors:ctx.indoors(),on:musicOn()&&!roomMuted()&&!document.hidden})
 },160)
}
