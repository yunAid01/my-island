import {effectContext} from './room-sound.ts'

// One stereo noise bed. A low swell arrives first, then brighter foam
// breaks over it and recedes. Reuse the buffer on later visits.
function wash(ctx:AudioContext,noise:AudioBuffer){
 const source=ctx.createBufferSource(),cut=ctx.createBiquadFilter()
 source.buffer=noise;source.loop=true
 cut.type='highpass';cut.frequency.value=62
 source.connect(cut)
 function layer(){
  const filter=ctx.createBiquadFilter(),volume=ctx.createGain()
  filter.type='lowpass';volume.gain.value=0
  cut.connect(filter).connect(volume).connect(ctx.destination)
  return (hz:number,level:number,fade=.19)=>{
   filter.frequency.setTargetAtTime(hz,ctx.currentTime,.22)
   volume.gain.setTargetAtTime(level,ctx.currentTime,fade)
  }
 }
 const sea=layer(),foam=layer()
 source.start()
 return (level:number)=>{
  const t=ctx.currentTime
  if(!level){
   sea(220,0,.065);foam(700,0,.065)
   source.stop(ctx.state==='running'?t+.52:t)
   return
  }
  const swell=1.18*t+.52*Math.sin(.53*t)+.3*Math.cos(.81*t)
  const body=.5+.5*Math.sin(swell),crest=(.5+.5*Math.sin(swell-.83))**3
  const set=level*(.85+.15*Math.sin(.37*t))
  sea(235+420*body,set*(.06+.13*body))
  foam(1360+3500*crest,set*(.004+.028*crest))
 }
}

export function surfSound(open=effectContext){
 let play:ReturnType<typeof wash>|undefined,noise:AudioBuffer|undefined
 return (level:number)=>{
  if(!level){play?.(0);play=undefined;return}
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
  play(level)
 }
}
