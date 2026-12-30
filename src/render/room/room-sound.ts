import {audioOutput} from '../hud/audio-volume.ts'
let context:AudioContext|undefined,muted=false,hushed=false
export const roomMuted=()=>muted||hushed
const sleep=()=>{if(context?.state==='running')void context.suspend().catch(()=>{})}
/** Silence for a while without touching the player's own choice. */
export function hushRooms(on:boolean){hushed=on;if(on)sleep()}
export function muteRoom(){
 muted=!muted
 if(muted)sleep()
 return muted
}

export function effectContext(){
 if(roomMuted()||typeof AudioContext==='undefined')return
 try{
  const ctx=context??=new AudioContext()
  if(ctx.state==='suspended')void ctx.resume().catch(()=>{})
  return ctx
 }catch{ /* Sound may be unavailable on this device. */ }
}

export function roomSound(notes:readonly number[]=[520,784],interval=.078,loud=.042,ring=.245){
 const ctx=effectContext()
 if(!ctx)return
 try{
  notes.forEach((f,i)=>{
   const note=ctx.createOscillator(),envelope=ctx.createGain(),at=ctx.currentTime+i*interval
   note.type='triangle'
   note.frequency.value=f
   envelope.gain.setValueAtTime(.0001,at)
   envelope.gain.exponentialRampToValueAtTime(loud,at+.011)
   envelope.gain.exponentialRampToValueAtTime(.0001,at+ring)
   note.connect(envelope).connect(audioOutput(ctx,'effects'))
   note.start(at)
   note.stop(at+ring+.005)
  })
 }catch{ /* The room also works without audio. */ }
}
