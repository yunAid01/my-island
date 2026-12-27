type ExpressPoint=readonly [u:number,v:number]
export const expressRail:Readonly<{gauge:number;head:number;half:number;center:number;trainScale:number;lead:number;radius:number}>
export const expressGate:Readonly<{run:number;innerRadius:number;spring:number;deck:number;outerRadius:number;plinthHalf:number;depth:number}>
export const expressLine:readonly ExpressPoint[]
export const expressGatePoint:ExpressPoint
export const expressGateYaw:number
export function expressWorld(site:{x:number;z:number},p:ExpressPoint):{x:number;z:number}
export function expressCorridor(u:number,v:number,margin?:number):boolean
export const expressApple:Readonly<{from:ExpressPoint;to:ExpressPoint}>
export const northApple:typeof expressApple
export function expressTree(x:number,z:number):ExpressPoint
