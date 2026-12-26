export function testSchedule({cores,memory,concurrency=0,serial=false,parallel=false}){
 const together=!serial&&(parallel?cores>=4&&memory>=4*1024**3:cores>=12&&memory>=8*1024**3)
 const workers=concurrency||Math.max(1,Math.min(8,Math.floor((cores-1)/(together?2:1)),Math.floor((memory/1024**3-1)*2/(together?2:1))))
 return {mode:together?'parallel':'serial',workers}
}
export async function runVerification(checks,build,run,mode){
 const light=checks.filter(step=>!step[2]),heavy=checks.filter(step=>step[2])
 const tests=async()=>{
  if(mode==='parallel')return Promise.all(heavy.map(run))
  const results=[]
  for(const step of heavy)results.push(await run(step))
  return results
 }
 const [lightResults,heavyResults]=await Promise.all([Promise.all(light.map(run)),tests()])
 if(![...lightResults,...heavyResults].every(Boolean))return false
 return run(build)
}
