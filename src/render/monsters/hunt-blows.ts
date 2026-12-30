import type {Region} from '../../world/land/terrain.ts'
export type Place={x:number,z:number,yaw:number}
export type LandedBlow={name:string,generation:number,power:number,region:Region,seed:number,slot:number,maxHp:number,position:Place,onDefeat?:()=>void}
type Deliver=(blow:LandedBlow,hits:number,settled:()=>void)=>Promise<'ok'|'wait'|'no'>
const pause=(ms:number)=>new Promise<void>(done=>setTimeout(done,ms))
/** Swings that landed on this screen, sent one request at a time. Those that pile up
 *  on one monster while a request is under way travel together in the next one. */
export function blowQueue(deliver:Deliver,chain:()=>number){
 const queue:LandedBlow[]=[]
 let running=false
 async function run(){
  if(running)return
  running=true
  try{
   for(let tries=0;queue.length;){
    const first=queue[0]!,most=chain();let n=1
    while(n<most&&queue[n]?.name===first.name&&queue[n]!.generation===first.generation)n++
    const last=queue[n-1]!,count=n
    const said=await deliver(last,count,()=>{queue.splice(0,count);tries=0})
    // Refused or unsure: the bar goes back to what the server last said, and the next read settles it.
    if(said==='no'||said==='wait'&&++tries>40)queue.length=0
    else if(said==='wait')await pause(60)
   }
  }finally{running=false}
 }
 return {
  add(blow:LandedBlow){queue.push(blow);void run()},
  busy:()=>running,
  owed:(name:string,generation:number)=>queue.reduce((n,b)=>n+(b.name===name&&b.generation===generation?b.power:0),0)
 }
}
