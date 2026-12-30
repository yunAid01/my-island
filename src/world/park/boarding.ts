function smooth(x:number){
 const u=Math.min(1,Math.max(0,x))
 return u*u*(3-2*u)
}
// The craft waits broadside until the rear passenger is seated.
export function boarding(seconds:number,index:number,count=2){
 const dock=Math.min(seconds,20-seconds)
 // The far bench boards first, then the near bench. Both rows are
 // settled before departure, including on the time-reversed approach.
 const delay=count>2?(index>=2?.31:0)+(index%2)*.04:index*.21
 const sit=smooth((dock-.1-delay)/(count>2?.83:.94))
 return {sit,lift:3.28*sit*(1-sit),travel:smooth((dock-1.32)/2.18)}
}

export function tripTime(seconds:number,returning:boolean){
 if(!returning||seconds>=16.5)return seconds
 if(seconds<=6.5)return Math.max(0,seconds-3)
 return 3.5+(seconds-6.5)*1.3
}
