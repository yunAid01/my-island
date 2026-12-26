import {arrange} from '../../world/music/arrange.ts'
import {scores,type Place} from '../../world/music/scores.ts'
import {playNote,smallRoom} from './instruments.ts'
export type Mood={place:Place,night:number,indoors:boolean,on:boolean}
export const musicLevel=.16
const ahead=1.3,rest=7
// Plays one island's tune at a time, a second or so ahead of the clock. With
// the music off, or the page hidden, the audio engine sleeps.
export function islandMusic(make:()=>AudioContext=()=>new AudioContext()){
 let ctx:AudioContext|undefined,room:GainNode|undefined,wall:BiquadFilterNode|undefined
 let stage:GainNode|undefined,place:Place|undefined,pass=Math.floor(Math.random()*6)
 let song:ReturnType<typeof arrange>|undefined,next=0,from=0
 function leave(){
  if(!ctx||!stage)return
  const old=stage,now=ctx.currentTime
  old.gain.cancelScheduledValues(now);old.gain.setTargetAtTime(0,now,.45)
  setTimeout(()=>old.disconnect(),3500)
  stage=undefined;song=undefined;place=undefined
 }
 function enter(to:Place){
  stage=ctx!.createGain();stage.connect(room!)
  place=to;song=undefined;from=ctx!.currentTime+1.5
 }
 return {
  tick({place:to,night,indoors,on}:Mood){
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
    wall.connect(master).connect(ctx.destination);room=smallRoom(ctx,wall)
   }
   if(ctx.state!=='running'){void ctx.resume().catch(()=>{});return}
   const now=ctx.currentTime
   // From inside a house the tune comes through the wall.
   wall!.frequency.setTargetAtTime(indoors?1100:9000,now,.5)
   if(place!==to){leave();enter(to)}
   if(!song){song=arrange(scores[to],pass++,night>.5?1:0);next=0;from=Math.max(from,now+.1)}
   // After a stall, skip what is already late instead of playing it in a heap.
   while(next<song.notes.length&&from+song.notes[next]!.at<now-.05)next++
   while(next<song.notes.length&&from+song.notes[next]!.at<now+ahead){
    const note=song.notes[next++]!
    playNote(ctx,stage!,note,Math.max(now,from+note.at))
   }
   if(next>=song.notes.length&&now>from+song.seconds){from+=song.seconds+rest;song=undefined}
  }
 }
}
