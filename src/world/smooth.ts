export function smooth(a:number,b:number,x:number){
 const p=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return p*p*(3-2*p)
}
