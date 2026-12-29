type Spot=readonly [x:number,z:number]
export const harbourWalls:readonly (readonly [Spot,Spot])[]
export const harbourLamps:readonly Spot[]
export const harbourTubs:readonly Spot[]
export function harbourDressBlocked(x:number,z:number):boolean
