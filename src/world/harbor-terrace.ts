// An original west lookout attached to the existing home promenade.
// Coordinates are pier-local metres; world rules use exactly this same slope.
export const terrace={left:-8.8,right:-1.44,back:14.45,front:19.82,rise:.84,rampStart:-2.15,rampEnd:-5.35} as const
export function terraceElevation(x:number){
 const t=Math.max(0,Math.min(1,(terrace.rampStart-x)/(terrace.rampStart-terrace.rampEnd)))
 return t*terrace.rise
}
// undefined = let the original harbor/terrain decide; null = railing barrier.
export function harborTerrace(x:number,z:number):number|null|undefined{
 const a=terrace
 if(x<a.left||x>a.right||z<a.back||z>a.front)return undefined
 if(x<a.left+.22||x<a.rampStart&&(z<a.back+.27||z>a.front-.24))return null
 return terraceElevation(x)
}