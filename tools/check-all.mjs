// Runs the parts of check.mjs side by side, each on its own port and in its
// own browser, and fails if any of them fails. At most six at a time.
import {spawn} from 'node:child_process'
import {availableParallelism} from 'node:os'
import {createInterface} from 'node:readline'
import {fileURLToPath} from 'node:url'
import {browserParts} from './check-parts.mjs'
const script=fileURLToPath(new URL('./check.mjs',import.meta.url)),began=Date.now()
const clock=()=>((Date.now()-began)/1000).toFixed(0).padStart(4)+'s'
const run=part=>new Promise(done=>{
 const child=spawn(process.execPath,[script,part],{stdio:['ignore','pipe','pipe']})
 for(const stream of [child.stdout,child.stderr])createInterface({input:stream}).on('line',line=>console.log(clock(),part.padEnd(12),line))
 child.on('error',error=>{console.error(error);done([part,1])})
 child.on('close',code=>{console.log(clock(),part.padEnd(12),'exit',code);done([part,code])})
})
const waiting=[...browserParts],results=[]
const worker=async()=>{for(let part;(part=waiting.shift());)results.push(await run(part))}
await Promise.all(Array.from({length:Math.max(2,Math.min(6,availableParallelism()>>1))},worker))
const failed=results.filter(([,code])=>code!==0).map(([part])=>part)
console.log(clock(),failed.length?'FAILED: '+failed.join(', '):'every part passed')
process.exitCode=failed.length?1:0
