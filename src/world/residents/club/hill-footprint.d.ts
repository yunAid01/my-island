export type HillHomeId='taeyoung'|'beomjin'|'seoyeon'
export type HillHome={readonly id:HillHomeId,readonly x:number,readonly z:number,readonly door:{readonly x:number,readonly z:number},readonly half:number,readonly back:number,readonly front:number}
export const hillHamletHomes:readonly [HillHome,HillHome,HillHome]
export const hillYard:Readonly<{left:number,right:number,back:number,front:number}>
export const hillFarm:Readonly<{x:number,z:number,half:number}>
export const hamletLanes:readonly (readonly (readonly [number,number])[])[]
export function hillHamletSolid(x:number,z:number,margin?:number):boolean
export function hillHamletCore(x:number,z:number,margin?:number):boolean
export function hillHamletFootprint(x:number,z:number,margin?:number):boolean
export function hillHamletConflicts(s:{decor?:readonly (readonly unknown[])[],freePlots?:readonly {region:string,x:number,z:number}[]}):{ok:boolean,decor:number[],freePlots:number[]}
