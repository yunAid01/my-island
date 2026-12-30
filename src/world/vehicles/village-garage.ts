// World coordinates. Keep the forecourt open for the turn out onto the plaza.
import {garageSite} from '../harbor/harbor-district.ts'
export const garageCenter=garageSite
export const garageSpot={x:garageCenter.x,z:garageCenter.z+4.5}

export function garageBlocked(x:number,z:number){
 return Math.abs(x-garageCenter.x)<4&&Math.abs(z-garageCenter.z)<2.75
}
export function nearGarage(x:number,z:number){
 const front=z-garageCenter.z
 return Math.abs(x-garageCenter.x)<2.55&&front>=2.75&&front<5.88
}
export function garageReserved(x:number,z:number,margin=0){
 const front=z-garageCenter.z
 return Math.abs(x-garageCenter.x)<4.4+margin&&front> -3.1-margin&&front<6.2+margin
}
