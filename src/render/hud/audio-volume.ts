export type AudioChannel='master'|'music'|'sea'|'effects'
type Levels=Record<AudioChannel,number>
const key='kkuik.audio.levels.v1'
const defaults:Levels={master:100,music:100,sea:100,effects:100}
const channels=Object.keys(defaults) as AudioChannel[]
export function readAudioLevels(read:()=>string|null):Levels{
 try{
  const raw=JSON.parse(read()??'{}'),out={...defaults}
  if(raw&&typeof raw==='object')for(const c of channels)if(typeof raw[c]==='number'&&Number.isFinite(raw[c]))out[c]=Math.round(Math.max(0,Math.min(100,raw[c])))
  return out
 }catch{return {...defaults}}
}
let saved:Levels|undefined
const levels=()=>saved??=readAudioLevels(()=>localStorage.getItem(key))
export const audioLevel=(channel:AudioChannel)=>levels()[channel]
export const effectiveAudioLevel=(channel:Exclude<AudioChannel,'master'>)=>audioLevel('master')*audioLevel(channel)/10000
type Bus={ctx:BaseAudioContext,node:GainNode,channel:Exclude<AudioChannel,'master'>}
const buses:Bus[]=[]
export function setAudioLevel(channel:AudioChannel,value:number){
 if(!Number.isFinite(value))return
 levels()[channel]=Math.round(Math.max(0,Math.min(100,value)))
 try{localStorage.setItem(key,JSON.stringify(levels()))}catch{ /* for this visit */ }
 for(const {ctx,node,channel:c} of buses){
  const n=effectiveAudioLevel(c)
  if(ctx.state==='running')node.gain.setTargetAtTime(n,ctx.currentTime,.035)
  else node.gain.value=n
 }
}
// Reuse each existing audio context, and adjust the bus for already-playing
// loops/notes as well as future ones. Never create or resume contexts here.
export function audioOutput(ctx:BaseAudioContext,channel:Exclude<AudioChannel,'master'>){
 const prior=buses.find(b=>b.ctx===ctx&&b.channel===channel)
 if(prior)return prior.node
 const node=ctx.createGain();node.gain.value=effectiveAudioLevel(channel);node.connect(ctx.destination)
 buses.push({ctx,node,channel});return node
}
