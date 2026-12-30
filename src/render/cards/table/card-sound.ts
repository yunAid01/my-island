import {effectContext} from '../../room/room-sound.ts'

// Paper on cloth: a short filtered breath of noise, never a tune.
let noise:AudioBuffer|undefined
function paper(pitch:number,loud:number,length:number){
 const ctx=effectContext();if(!ctx)return
 if(!noise){noise=ctx.createBuffer(1,ctx.sampleRate*.2,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime
 s.buffer=noise;f.type='bandpass';f.frequency.value=pitch;f.Q.value=1.1
 g.gain.setValueAtTime(loud,t);g.gain.exponentialRampToValueAtTime(.0001,t+length)
 s.connect(f).connect(g).connect(ctx.destination);s.start(t);s.stop(t+length)
}
export const riffleSound=()=>paper(3100,.09,.035)
export const slapSound=()=>{paper(900,.3,.09);paper(2400,.14,.05)}
