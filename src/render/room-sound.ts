let context:AudioContext|undefined,muted=false
export const roomMuted=()=>muted
export function muteRoom(){
 muted=!muted
 if(muted&&context?.state==='running')void context.suspend().catch(()=>{})
 return muted
}

export function roomSound(notes:readonly number[]=[520,784],interval=.078,loud=.042,ring=.245){
 if(muted||typeof AudioContext==='undefined')return
 try{
  const ctx=context??=new AudioContext()
  if(ctx.state==='suspended')void ctx.resume().catch(()=>{})
  notes.forEach((f,i)=>{
   const note=ctx.createOscillator(),envelope=ctx.createGain(),at=ctx.currentTime+i*interval
   note.type='triangle'
   note.frequency.value=f
   envelope.gain.setValueAtTime(.0001,at)
   envelope.gain.exponentialRampToValueAtTime(loud,at+.011)
   envelope.gain.exponentialRampToValueAtTime(.0001,at+ring)
   note.connect(envelope).connect(ctx.destination)
   note.start(at)
   note.stop(at+ring+.005)
  })
 }catch{ /* The room also works without audio. */ }
}
