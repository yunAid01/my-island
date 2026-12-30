import {nightfall} from '../world/sky/sunlight.ts'
import {islandWeather} from '../island-time.ts'
import {payChime} from '../render/music/chime.ts'
import {islandMusic} from '../render/music/player.ts'
import {musicOn} from '../render/music/music-setting.ts'
import {shoreLevel,shoreKind,type ShoreKind} from '../world/land/shore-level.ts'
import {surfSound} from '../render/sea/surf-sound.ts'
import {railClock} from '../world/island-rail/footing.ts'
import {railSoundClock} from '../world/island-rail/rail-sound.ts'
import {railSound} from '../render/island-rail/rail-sound.ts'
import {roomMuted} from '../render/room/room-sound.ts'
import {menuSound} from '../render/hud/ui-feel.ts'
import {purseWatch} from '../world/music/purse.ts'
import {musicPlace,type MusicPlace} from '../world/music/repertoire.ts'
import type {Place} from '../world/music/scores.ts'
// Runs on its own slow clock: rooms and rides draw their own frames, and the
// music should not care which of them is on the screen.
export function islandAudio(ctx:{now:()=>number,seconds:()=>number,purse:()=>{miles:number},place:()=>Place,indoors:()=>boolean,position:()=>{x:number,z:number},seed:()=>number,away:()=>boolean}){
 const music=islandMusic(),spent=purseWatch(ctx.purse),surf=surfSound(),rail=railSoundClock(),playRail=railSound()
 let station:MusicPlace|undefined
 let last:{place:Place,seed:number,x:number,z:number,level:number,kind:ShoreKind}|undefined
 document.addEventListener('visibilitychange',()=>{if(document.hidden){surf(0);playRail.stop()}})
 const touched=()=>navigator.userActivation?.hasBeenActive!==false
 setInterval(()=>{
  if(spent()&&menuSound()&&touched())payChime()
  if(!touched())return
  const place=ctx.place(),indoors=ctx.indoors(),on=!roomMuted()&&!document.hidden
  const spot=ctx.position()
  const railLocal=place==='home'&&!ctx.away(),railOn=on&&menuSound()&&!indoors&&railLocal
  if(!railOn)playRail.stop()
  for(const cue of rail(railLocal?railClock():undefined,spot,railOn))playRail(cue)
  if(!indoors||!station)station=musicPlace(place,spot,station)
  const ms=ctx.now()
  music.tick({place:station,ms,night:nightfall(ms,islandWeather()).night,indoors,on:musicOn()&&on})
  if(!on||!menuSound()||indoors||ctx.away()||place==='park'||place==='city')return surf(0)
  const {x,z}=spot,seed=ctx.seed()
  if(!last||last.place!==place||last.seed!==seed||Math.hypot(x-last.x,z-last.z)>.5){
   const level=shoreLevel(place,seed,x,z)
   last={place,seed,x,z,level,kind:level?shoreKind(place,seed,x,z):'sand'}
  }
  surf(last.level,ctx.seconds(),last.kind)
 },160)
}
