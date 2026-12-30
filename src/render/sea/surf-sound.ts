import {audioOutput} from '../hud/audio-volume.ts'
import type {ShoreKind} from '../../world/land/shore-level.ts'
import {surfCycle} from '../../world/sky/surf-cycle.ts'
import {effectContext} from '../room/room-sound.ts'

// One stereo source feeds four bands. The water rolls in, breaks, drains
// through the sand, then taps the rock face or timber on its way back.
function wash(ctx:AudioContext,noise:AudioBuffer){
 const source=ctx.createBufferSource(),cut=ctx.createBiquadFilter()
 source.buffer=noise;source.loop=true
 cut.type='highpass';cut.frequency.value=61
 source.connect(cut)
 function layer(type:BiquadFilterType,q:number){
  const filter=ctx.createBiquadFilter(),volume=ctx.createGain()
  filter.type=type;filter.Q.value=q;volume.gain.value=0
  cut.connect(filter).connect(volume).connect(audioOutput(ctx,'sea'))
  return (hz:number,level:number,fade=.1)=>{
   filter.frequency.setTargetAtTime(hz,ctx.currentTime,fade)
   volume.gain.setTargetAtTime(level,ctx.currentTime,fade)
  }
 }
 const roll=layer('lowpass',.2),foam=layer('bandpass',.64)
 const drain=layer('bandpass',1.2),splash=layer('bandpass',1.55)
 source.start()
 return (level:number,seconds:number|undefined,kind:ShoreKind)=>{
  const t=ctx.currentTime
  if(!level){
   for(const band of [roll,foam,drain,splash])band(300,0,.06)
   source.stop(ctx.state==='running'?t+.52:t)
   return
  }
  // Lead the smoothing filter and the 160 ms control interval by half a tick.
  const {size,body,crest,pull,phase}=surfCycle((seconds??t)+.15)
  const rock=kind==='rocks',pier=kind==='pilings'
  const energy=size*level,turn=Math.cos(phase*3-.8)*.5+.5
  const scatter=.5+.28*Math.sin(phase*7)+.22*Math.cos(phase*11)
  roll(210+body*(rock?310:430),level*.049+energy*body*(rock?.185:.127),.14)
  foam(930+size*(rock?1930:pier?1210:1480),energy*(.004+crest*(rock?.047:pier?.029:.034)),.07)
  drain(3400+1500*turn,energy*pull*(.55+.45*scatter)*(pier?.009:.019),.12)
  splash(pier?430+turn*490:rock?670+turn*880:1720+turn*1360,
   energy*(pier?.074:rock?.052:.012)*(.33+.67*turn)*(crest+.55*pull*scatter),.06)
 }
}

export function surfSound(open=effectContext){
 let play:ReturnType<typeof wash>|undefined,noise:AudioBuffer|undefined
 return (level:number,seconds?:number,kind:ShoreKind='sand')=>{
  if(!level){play?.(0,0,kind);play=undefined;return}
  if(!play){
   const ctx=open()
   if(!ctx)return
   if(!noise){
    noise=ctx.createBuffer(2,138019,22050)
    for(let ch=0;ch<2;ch++){
     const data=noise.getChannelData(ch)
     for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
    }
   }
   play=wash(ctx,noise)
  }
  play(level,seconds,kind)
 }
}
