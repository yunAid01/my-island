// Verified invalidations only schedule the existing authenticated read.
// They cannot themselves create a peer, extend a lease, or become authority.
export function accountHintSnapshot({reader,active,onSnapshot,retries=0,clock=Date.now,setTimer=setTimeout,clearTimer=clearTimeout}){
 if(typeof active!=='function'||typeof onSnapshot!=='function'||typeof reader?.read!=='function')throw Error('Missing snapshot dependencies')
 let stopped=false,busy=false,queued=false,last=-Infinity,misses=0,timer
 function clear(){if(timer!==undefined){clearTimer(timer);timer=undefined}}
 function stop(){stopped=true;queued=false;clear();reader.stop();onSnapshot(null)}
 function schedule(){
  if(stopped||busy||!queued||timer!==undefined)return
  if(!active()){stop();return}
  // Reader measures its own request start after our scheduler timestamp.
  // A little guard avoids a timer at exactly 1s returning the old cache.
  timer=setTimer(run,Math.max(0,last+1050-clock()))
 }
 async function run(){
  timer=undefined
  if(stopped||!active()){stop();return}
  queued=false;busy=true;last=clock()
  try{
   const data=await reader.read()
   if(stopped)return
   if(!active()){stop();return}
   // A late or lost reply adopts nothing; ask again only a bounded number of times.
   if(!data){if(misses++<retries)queued=true;else stop();return}
   misses=0
   onSnapshot(data)
  }catch{if(!stopped)stop()}
  finally{busy=false;schedule()}
 }
 function request(){if(stopped)return false;queued=true;schedule();return !stopped}
 return {baseline:request,hint(h){return Number.isSafeInteger(h?.expires)&&h.expires>clock()?request():false},stop}
}
