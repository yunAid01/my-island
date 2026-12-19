function smooth(x:number){
 const u=Math.min(1,Math.max(0,x))
 return u*u*(3-2*u)
}
// The craft waits broadside until the rear passenger is seated.
export function boarding(seconds:number,index:number){
 const dock=Math.min(seconds,20-seconds)
 const sit=smooth((dock-.1-index*.21)/.94)
 return {sit,lift:3.28*sit*(1-sit),travel:smooth((dock-1.32)/2.18)}
}
