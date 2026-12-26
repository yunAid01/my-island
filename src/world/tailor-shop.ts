export const tailorCenter={x:23.6,z:-25.6}
export const tailorSpot={x:tailorCenter.x,z:tailorCenter.z+3}

export function tailorBlocked(x:number,z:number){
 return Math.abs(x-tailorCenter.x)<2.86&&Math.abs(z-tailorCenter.z)<2.05
}
export function nearTailor(x:number,z:number){
 const front=z-tailorCenter.z
 return Math.abs(x-tailorCenter.x)<2.2&&front>=2.05&&front<4.15
}
export function tailorReserved(x:number,z:number){
 const front=z-tailorCenter.z
 return Math.abs(x-tailorCenter.x)<3.36&&front> -2.6&&front<4.5
}
