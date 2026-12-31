import {whirlStages} from '../../world/monsters/toy-hammer.ts'
import {menuSound} from '../hud/ui-feel.ts'
import {effectContext} from '../room/room-sound.ts'
import {popAt} from './crush.ts'

const hear=18
/** Quiet with distance from the player at this screen; silent past a short walk. */
export const loudness=(far:number)=>Math.max(0,1-far/hear)**2
const open=()=>menuSound()&&(typeof navigator==='undefined'||navigator.userActivation?.hasBeenActive!==false)?effectContext():undefined

// One gliding tone: [seconds, hertz] corners under a soft rise and fall.
function glide(ctx:AudioContext,type:OscillatorType,corners:readonly (readonly [number,number])[],loud:number,wait=0){
 const tone=ctx.createOscillator(),volume=ctx.createGain(),at=ctx.currentTime+wait,long=corners.at(-1)![0]
 tone.type=type
 tone.frequency.setValueAtTime(corners[0]![1],at)
 for(const [s,hz] of corners.slice(1))tone.frequency.exponentialRampToValueAtTime(hz,at+s)
 volume.gain.setValueAtTime(.0001,at)
 volume.gain.exponentialRampToValueAtTime(Math.max(.0002,loud),at+.012)
 volume.gain.exponentialRampToValueAtTime(.0001,at+long)
 tone.connect(volume).connect(ctx.destination)
 tone.start(at);tone.stop(at+long+.01)
}
/** The bellows: a squeezed "ppyong" over a small thump. A bigger hammer sounds lower. */
function squeak(ctx:AudioContext,power:number,loud:number){
 const k=1-.32*power,s=1+.55*power
 glide(ctx,'triangle',[[0,430*k],[.055*s,1480*k],[.12*s,1050*k],[.25*s,620*k]],.085*loud)
 glide(ctx,'sine',[[0,860*k],[.055*s,2960*k],[.17*s,1700*k]],.018*loud)
 if(power)glide(ctx,'sine',[[0,170],[.16,52]],(.05+.06*power)*loud)
}
function springBack(ctx:AudioContext,power:number,loud:number){
 glide(ctx,'sine',[[0,250],[.075,760],[.15,640]],(.035+.03*power)*loud)
}

/** Follows one character's drawn hammer play, so picture and sound cannot drift apart. */
export function hammerSound(start=open){
 let whirr:{tone:OscillatorNode,volume:GainNode}|undefined,stage=0,flat=Infinity,tapped=-Infinity
 // Every frame books the end again: the whirr fades by itself once frames stop.
 function whirl(turn:number,level:number,far:number){
  const ctx=start(),loud=loudness(far)
  if(!ctx||!loud){whirr=undefined;return}
  const t=ctx.currentTime
  if(!whirr){
   const tone=ctx.createOscillator(),volume=ctx.createGain(),soft=ctx.createBiquadFilter()
   tone.type='sawtooth';soft.type='lowpass';soft.frequency.value=900
   volume.gain.value=0;tone.frequency.value=120
   tone.connect(soft).connect(volume).connect(ctx.destination)
   const own=whirr={tone,volume}
   tone.onended=()=>{if(whirr===own)whirr=undefined}
   tone.start(t)
  }
  const {tone,volume}=whirr,pass=.5+.5*Math.cos(turn),now=Math.floor(level*whirlStages+.001)
  tone.frequency.setTargetAtTime(120+230*level+45*pass,t,.04)
  volume.gain.cancelScheduledValues(t)
  volume.gain.setTargetAtTime((.012+.016*level)*(.35+.65*pass)*loud,t,.03)
  volume.gain.setTargetAtTime(0,t+.12,.04)
  tone.stop(t+.4)
  // Neither a long frame, which ends the whirr early, nor a friend's late packet,
  // which steps back a little, may ring the same stage again. A new charge does.
  if(level<.04||now<stage-1)stage=0
  if(now>stage){stage=now;glide(ctx,'sine',[[0,330+48*now],[.07,600+90*now],[.12,560+84*now]],.035*loud)}
 }
 return {
  whirl,
  crush(age:number,power:number,far:number){
   const before=age<flat?-1:flat;flat=age
   const hit=before<0&&age<.3,pop=before>=0&&before<popAt&&age>=popAt
   const ctx=hit||pop?start():undefined,loud=loudness(far)
   if(ctx&&loud)(hit?squeak:springBack)(ctx,power,loud)
  },
  tap(t:number,far:number){
   const fresh=t-tapped>.3||t<tapped;tapped=t
   const ctx=fresh?start():undefined,loud=loudness(far)
   if(ctx&&loud)squeak(ctx,0,loud*.8)
  }
 }
}
