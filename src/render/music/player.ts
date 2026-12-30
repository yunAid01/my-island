import {audioOutput} from '../hud/audio-volume.ts'
import {arrange} from '../../world/music/arrange.ts'
import {nowPlaying,type MusicPlace} from '../../world/music/repertoire.ts'
import {playNote,smallRoom} from './instruments.ts'
export type Mood={place:MusicPlace,ms:number,night:number,indoors:boolean,on:boolean}
export const musicLevel=.16
const ahead=1.3
// Plays one island's tune at a time, a second or so ahead of the clock. With
// the music off, or the page hidden, the audio engine sleeps.
export function islandMusic(make:()=>AudioContext=()=>new AudioContext()){
 let ctx:AudioContext|undefined,room:GainNode|undefined,wall:BiquadFilterNode|undefined
 let stage:GainNode|undefined,place:MusicPlace|undefined,started=0
 let song:ReturnType<typeof arrange>|undefined,next=0,from=0
 function leave(){
  if(!ctx||!stage)return
  const old=stage,now=ctx.currentTime
  old.gain.cancelScheduledValues(now);old.gain.setTargetAtTime(0,now,.45)
  setTimeout(()=>old.disconnect(),3500)
  stage=undefined;song=undefined;place=undefined
 }
 function enter(to:MusicPlace){
  stage=ctx!.createGain();stage.connect(room!)
  stage.gain.value=0;stage.gain.setTargetAtTime(1,ctx!.currentTime,.55)
  place=to;song=undefined
 }
 return {
  tick({place:to,ms,night,indoors,on}:Mood){
   if(!on){
    if(place)leave()
    else if(ctx?.state==='running'&&ctx.currentTime>from)void ctx.suspend().catch(()=>{})
    if(ctx)from=Math.min(from,ctx.currentTime+3)
    return
   }
   if(!ctx){
    ctx=make()
    wall=ctx.createBiquadFilter();wall.type='lowpass';wall.frequency.value=9000
    const master=ctx.createGain();master.gain.value=musicLevel
    wall.connect(master).connect(audioOutput(ctx,'music'));room=smallRoom(ctx,wall)
   }
   if(ctx.state!=='running'){void ctx.resume().catch(()=>{});return}
   const now=ctx.currentTime
   // From inside a house the tune comes through the wall.
   wall!.frequency.setTargetAtTime(indoors?1100:9000,now,.5)
   const light=night>.5?1:0,slot=nowPlaying(to,ms,light)
   const origin=now+(slot.start-ms)/1000
   if(place!==to||started!==slot.start||Math.abs(origin-from)>.35){leave();enter(to)}
   if(!song){
    song=arrange(slot.score,slot.pass,light)
    started=slot.start;next=0;from=origin
   }
   // After a stall, skip what is already late instead of playing it in a heap.
   while(next<song.notes.length&&from+song.notes[next]!.at<now-.05)next++
   while(next<song.notes.length&&from+song.notes[next]!.at<now+ahead){
    const note=song.notes[next++]!
    playNote(ctx,stage!,note,Math.max(now,from+note.at))
   }
  }
 }
}
