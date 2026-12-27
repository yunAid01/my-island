const tau=2*Math.PI
// The 13-hour weather clock contains whole groups of 180 seconds.
// Zero phase is the moment the front reaches the sand. The next group
// changes the spacing and energy continuously, even across a clock wrap.
export function surfCycle(seconds:number){
 const group=tau*(seconds%180)/180
 const phase=(34*group+.81*Math.sin(5*group)+.39*Math.sin(9*group))%tau
 const size=.76+.15*Math.cos(7*group)+.09*Math.sin(3*group)
 const pulse=(offset:number,power:number)=>Math.pow(.5+.5*Math.cos(phase-offset),power)
 return {phase,size,body:pulse(-.58,2),crest:pulse(0,9),pull:pulse(1.52,4)}
}
