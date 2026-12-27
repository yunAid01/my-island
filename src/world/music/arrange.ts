import type {Score,Voice} from './scores.ts'
export type Note={at:number,pitch:number,length:number,loud:number,voice:Voice|'pad'|'bass'|'shaker'}
export type Step={step:number,at:number,length:number}
const semitone=(score:Score,step:number)=>{
 const n=step-1,octave=Math.floor(n/7)
 return score.root+octave*12+score.scale[n-octave*7]!
}
export function readTune(text:string):Step[][]{
 return text.split('|').map(bar=>{
  let at=0
  return bar.trim().split(/\s+/).map(word=>{
   const [name='',time='1']=word.split(':'),low=name.endsWith(','),length=Number(time)
   const note={step:name==='0'?NaN:Number.parseInt(name)-(low?7:0),at,length}
   at+=length
   return note
  })
 })
}
// Repeatable luck, so a pass can be checked and heard again.
export function luck(seed:number){
 let s=(seed*2654435761)>>>0
 return ()=>{s=(s+0x6d2b79f5)>>>0;let v=Math.imul(s^s>>>15,1|s);v^=v+Math.imul(v^v>>>7,61|v);return ((v^v>>>14)>>>0)/4294967296}
}
// Who carries the tune, how full it sounds and
// a few small turns change from pass to pass, so it does not wear thin.
export function arrange(score:Score,pass:number,night=0){
 const beat=30/(score.bpm*(1-.12*night)),roll=luck(pass+1),notes:Note[]=[]
 const leads:Voice[]=pass%3===1?[score.second,score.lead,score.lead,score.second]:[score.lead,score.second,score.second,score.lead]
 // Now and then the tune steps back for a verse and leaves only the chords.
 const quiet=pass%3===2?1:-1
 const put=(bar:number,at:number,pitch:number,length:number,loud:number,voice:Note['voice'])=>
  notes.push({at:(bar*score.bar+at)*beat+(voice==='pad'?0:roll()*.012),pitch,length:length*beat,loud:score.level*loud*(voice==='pad'?1:.88+roll()*.24),voice})
 let bar=0
 const sections=pass%2?[score.a,score.b,score.b,score.a]:[score.a,score.a,score.b,score.a]
 sections.forEach((part,verse)=>{
  const chords=[...part.chords].map(Number)
  readTune(part.tune).forEach((steps,i)=>{
   const chord=chords[i]!,tone=(k:number)=>semitone(score,chord+2*k)
   const down=tone(0)>score.root+5?-24:-12
   if(score.pad)for(const k of [0,1,2])put(bar,0,tone(k)-12,score.bar,.12*score.pad,'pad')
   // The last bass note of a bar leans on the fifth, the others on the root.
   const fifth=tone(2)+down-(tone(2)>score.root+9?12:0),turn=score.bass.lastIndexOf('x')
   ;[...score.bass].forEach((c,at)=>{if(c==='x')put(bar,at,at&&at===turn?fifth:tone(0)+down,2,at?.3:.42,'bass')})
   ;[...score.arp].forEach((c,at)=>{if(c!=='.'&&(verse||i>1||at===0))put(bar,at,tone(Number(c))-(tone(0)>score.root+7?12:0),2,.2,score.under)})
   if(night<.5&&verse)[...score.beat].forEach((c,at)=>{if(c==='x')put(bar,at,0,.5,at%2?.05:.08,'shaker')})
   if(verse!==quiet)for(const n of steps){
    if(Number.isNaN(n.step))continue
    const pitch=semitone(score,n.step)
    put(bar,n.at,pitch,n.length,.5,leads[verse]!)
    // A grace note from the step above, only on long notes.
    if(verse&&n.length>=4&&n.length<score.bar&&roll()<.22)put(bar,n.at+n.length-1,semitone(score,n.step+1),1,.26,leads[verse]!)
   }
   bar++
  })
 })
 return {notes:notes.sort((a,b)=>a.at-b.at),seconds:bar*score.bar*beat}
}
