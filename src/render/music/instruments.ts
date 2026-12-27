import type {Note} from '../../world/music/arrange.ts'
// Every sound is drawn from plain waves, so there is nothing to download.
// A partial is [times the pitch, loudness, seconds to fade].
type Timbre={wave:OscillatorType,rise:number,partials:readonly (readonly [number,number,number])[]}
const struck:Partial<Record<Note['voice'],Timbre>>={
 harp:{wave:'sine',rise:.009,partials:[[1,.9,1.95],[2,.29,.88],[3,.18,.36],[4,.04,.12]]},
 glass:{wave:'sine',rise:.021,partials:[[1,.69,2.45],[2.01,.19,1.31],[4.1,.12,.78]]},
 reed:{wave:'triangle',rise:.049,partials:[[1,.72,1.52],[2,.13,.97],[3,.11,.79]]},
 box:{wave:'sine',rise:.004,partials:[[1,.8,1.5],[3,.16,.5],[5.4,.05,.14]]},
 bell:{wave:'sine',rise:.006,partials:[[1,.75,2.6],[2.76,.14,.9],[5.4,.04,.3]]},
 marimba:{wave:'sine',rise:.004,partials:[[1,1,.62],[3.9,.17,.1]]},
 pluck:{wave:'triangle',rise:.005,partials:[[1,.85,1.1],[2,.22,.42],[3,.07,.2]]},
 keys:{wave:'sine',rise:.007,partials:[[1,.85,1.4],[2,.2,.8],[7,.03,.09]]},
 bass:{wave:'triangle',rise:.012,partials:[[1,1,.95]]}
}
const pitchOf=(midi:number)=>440*2**((midi-69)/12)
const hush=.0001
let grains:{ctx:BaseAudioContext,buffer:AudioBuffer}|undefined
function seeds(ctx:BaseAudioContext){
 if(grains?.ctx===ctx)return grains.buffer
 const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.09),ctx.sampleRate),data=buffer.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length)**2
 grains={ctx,buffer}
 return buffer
}
export function playNote(ctx:BaseAudioContext,out:AudioNode,note:Note,at:number){
 const tone=(wave:OscillatorType,pitch:number,shape:(gain:AudioParam)=>number,through:AudioNode=out)=>{
  const wire=ctx.createOscillator(),gain=ctx.createGain()
  wire.type=wave;wire.frequency.value=pitch
  gain.gain.setValueAtTime(hush,at)
  const end=shape(gain.gain)
  wire.connect(gain).connect(through)
  wire.start(at);wire.stop(end)
  return wire
 }
 if(note.voice==='shaker'){
  const grain=ctx.createBufferSource(),bright=ctx.createBiquadFilter(),gain=ctx.createGain()
  grain.buffer=seeds(ctx);bright.type='highpass';bright.frequency.value=5200;gain.gain.value=note.loud
  grain.connect(bright).connect(gain).connect(out);grain.start(at)
  return
 }
 const pitch=pitchOf(note.pitch)
 if(note.voice==='pad'){
  const soft=ctx.createBiquadFilter();soft.type='lowpass';soft.frequency.value=850;soft.connect(out)
  for(const cents of [-5,5])tone('triangle',pitch,g=>{
   const end=at+note.length+1.4,rise=Math.min(1.1,note.length*.45)
   g.linearRampToValueAtTime(note.loud,at+rise);g.setValueAtTime(note.loud,at+note.length)
   g.linearRampToValueAtTime(hush,end);return end
  },soft).detune.value=cents
  return
 }
 if(note.voice==='flute'){
  const hold=at+Math.max(.12,note.length*.92),end=hold+.22,breath=(loud:number)=>(g:AudioParam)=>{
   g.linearRampToValueAtTime(loud,at+.07);g.linearRampToValueAtTime(loud*.72,hold);g.linearRampToValueAtTime(hush,end);return end
  }
  const wires=[tone('sine',pitch,breath(note.loud*.62)),tone('triangle',pitch,breath(note.loud*.16))]
  if(note.length>.6){
   const sway=ctx.createOscillator(),depth=ctx.createGain()
   sway.frequency.value=4.8;depth.gain.setValueAtTime(0,at+.25);depth.gain.linearRampToValueAtTime(9,at+.7)
   sway.connect(depth);wires.forEach(w=>depth.connect(w.detune));sway.start(at);sway.stop(end)
  }
  return
 }
 const timbre=struck[note.voice]!
 // High bars ring shorter than low ones, as on a real instrument.
 const ring=Math.min(1.35,Math.max(.55,(523/pitch)**.4))
 for(const [times,loud,fade] of timbre.partials){
  if(pitch*times>9000)continue
  tone(timbre.wave,pitch*times,g=>{
   const end=at+timbre.rise+fade*ring
   g.exponentialRampToValueAtTime(Math.max(hush,note.loud*loud),at+timbre.rise);g.exponentialRampToValueAtTime(hush,end)
   return end+.02
  })
 }
}
// Two short echoes, one to each side: a little air without a heavy reverb.
export function smallRoom(ctx:BaseAudioContext,out:AudioNode){
 const door=ctx.createGain(),warm=ctx.createBiquadFilter()
 warm.type='lowpass';warm.frequency.value=2600
 door.connect(out)
 const send=ctx.createGain();send.gain.value=.2;door.connect(send).connect(warm)
 for(const [seconds,side] of [[.23,-.6],[.34,.6]] as const){
  const late=ctx.createDelay(1),again=ctx.createGain(),pan=ctx.createStereoPanner()
  late.delayTime.value=seconds;again.gain.value=.34;pan.pan.value=side
  warm.connect(late);late.connect(again).connect(late);late.connect(pan).connect(out)
 }
 return door
}
