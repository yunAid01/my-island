import {effectContext} from '../room/room-sound.ts'
let grain:AudioBuffer|undefined
function breath(ctx:AudioContext,from:number,to:number,loud:number,length:number,q:number){
 if(!grain||grain.sampleRate!==ctx.sampleRate){
  grain=ctx.createBuffer(1,ctx.sampleRate/2,ctx.sampleRate);const d=grain.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 }
 const at=ctx.currentTime,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
 s.buffer=grain;f.type='bandpass';f.Q.value=q
 f.frequency.setValueAtTime(from,at);f.frequency.exponentialRampToValueAtTime(to,at+length)
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(loud,at+length*.22);g.gain.exponentialRampToValueAtTime(.0001,at+length)
 s.connect(f).connect(g).connect(ctx.destination);s.start(at);s.stop(at+length+.01)
}
function knock(ctx:AudioContext,type:OscillatorType,from:number,to:number,loud:number,length:number){
 const at=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain()
 o.type=type;o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+length*.8)
 g.gain.setValueAtTime(loud,at);g.gain.exponentialRampToValueAtTime(.0001,at+length)
 o.connect(g).connect(ctx.destination);o.start(at);o.stop(at+length+.01)
}
export type Cue='swish'|'sword'|'spear'|'fall'|'hurt'|'coin'
/** Air for the swing, a soft thump for the bite and a pop when somebody is out. */
export function strikeSound(cue:Cue,heavy=false,again=false){
 const ctx=effectContext();if(!ctx)return
 try{
  if(cue==='swish')return breath(ctx,(heavy?520:900)*(again?1.25:1),(heavy?1900:3200)*(again?1.2:1),again?.036:.05,again?.13:.16,1.1)
  if(cue==='fall'){knock(ctx,'triangle',340,920,.07,.2);return breath(ctx,1800,500,.05,.2,.8)}
  if(cue==='coin'){knock(ctx,'triangle',1180,1190,.05,.09);return knock(ctx,'triangle',1760,1780,.045,.24)}
  if(cue==='hurt'){knock(ctx,'triangle',300,120,.1,.2);return breath(ctx,900,240,.07,.13,.7)}
  knock(ctx,'sine',heavy?170:215,heavy?52:74,.2,heavy?.2:.14)
  breath(ctx,cue==='sword'?2600:1500,380,.12,.09,.7)
  knock(ctx,'triangle',cue==='sword'?1480:760,cue==='sword'?1180:430,.028,cue==='sword'?.16:.07)
 }catch{ /* The blow also lands without sound. */ }
}
