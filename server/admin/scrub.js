// Error text is written by code, but may quote what a person typed. Keep the
// shape of the fault and drop anything that could be words, names or secrets.
const secret=/\b(?:Bearer\s+\S+|f1\.\S+|sb_\w+|eyJ[\w.-]+)|[\w+/-]{24,}={0,2}|\S+@\S+\.\S+/g
const hangul=/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]+(?:[\s.,!?~]*[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]+)*/g
const quoted=/"[^"]*"|“[^”]*”|`[^`]*`|'[^']*[^\w$'.-][^']*'/g
export const scrub=(value,most)=>typeof value!=='string'?'':value.slice(0,4000)
 .replace(quoted,'"…"').replace(secret,'…').replace(hangul,'…').replace(/\s+/g,' ').trim().slice(0,most)
// Where it happened: function names and line numbers, never addresses or ids.
export const frames=(stack,most=3)=>typeof stack!=='string'?'':stack.slice(0,6000).split('\n')
 .filter(line=>/:\d+:\d+/.test(line)).slice(0,most).map(line=>{
  const [,file='',row,column]=/([\w.-]*):(\d+):(\d+)\)?\s*$/.exec(line)??[]
  const name=/^\s*(?:at\s+(?:async\s+)?)?([\w$.<>]{1,60})\s*[(@]/.exec(line)?.[1]??''
  return row?(name+' '+(/\.m?js$/.test(file)?file:'')+':'+row+':'+column).trim():''
 }).filter(Boolean).join(' < ').slice(0,400)
