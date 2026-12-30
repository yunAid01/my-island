import {audioOutput} from '../hud/audio-volume.ts'
import {effectContext} from '../room/room-sound.ts'
import type {RailCue} from '../../world/island-rail/rail-sound.ts'

// Original short synthesized sound effects; reuse the room audio context.
export function railSound(open=effectContext){
 let noise:{ctx:AudioContext,buffer:AudioBuffer}|undefined
 const active=new Set<AudioScheduledSourceNode>()
 const watch=(node:AudioScheduledSourceNode)=>{active.add(node);node.onended=()=>{active.delete(node)}}
 const play=(cue:RailCue)=>{
  if(cue.level<=0)return
  const ctx=open()
  if(!ctx||ctx.state!=='running')return
  const t=ctx.currentTime
  try{
   if(cue.kind==='bell'){
    for(let i=0;i<3;i++)for(const [freq,weight] of [[880,1],[1323,.25],[2070,.12]] as const){
     const at=t+i*.32,osc=ctx.createOscillator(),e=ctx.createGain()
     osc.type='sine';osc.frequency.value=freq
     e.gain.setValueAtTime(.0001,at);e.gain.exponentialRampToValueAtTime(.055*cue.level*weight,at+.008)
     e.gain.exponentialRampToValueAtTime(.0001,at+.25)
     osc.connect(e).connect(audioOutput(ctx,'effects'));watch(osc);osc.start(at);osc.stop(at+.26)
    }
    return
   }
   if(!noise||noise.ctx!==ctx){
    const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*1.6),ctx.sampleRate),data=buffer.getChannelData(0)
    let seed=1039
    for(let i=0;i<data.length;i++){seed=seed*16807%2147483647;data[i]=seed/1073741823.5-1}
    noise={ctx,buffer}
   }
   const hiss=cue.kind==='hiss',duration=hiss?1.25:.25
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),e=ctx.createGain()
   src.buffer=noise.buffer
   filter.type=hiss?'highpass':'bandpass';filter.frequency.setValueAtTime(hiss?2200:560+cue.speed*65,t);filter.Q.value=hiss?.25:.66
   e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime((hiss?.095:.11)*cue.level,t+(hiss?.08:.025))
   e.gain.exponentialRampToValueAtTime(.0001,t+duration)
   src.connect(filter).connect(e).connect(audioOutput(ctx,'effects'));watch(src);src.start(t,hiss?0:.3+(cue.speed%1)*.25,duration);src.stop(t+duration+.005)
  }catch{ /* Audio must never interrupt the game clock. */ }
 }
 return Object.assign(play,{stop(){for(const node of active){try{node.stop()}catch{ /* Already ended. */ }}active.clear()}})
}