// 꾸익 건설: the west end of the shopping street, with its crane yard behind it.
// w and d are half sizes. Everybody walks up from the south.
export const officeSite={x:-46.5,z:29.4,w:4.35,d:3.05} as const
export const officeYard={x:-46.5,z:23.2,w:2.35,d:2.35} as const
export const foreman={x:officeSite.x+3.35,z:officeSite.z+3.95,yaw:-.18} as const
export const officeLane=[[officeSite.x,34.35],[officeSite.x,33.4]] as const
const {abs}=Math
export const officeBlocked=(x:number,z:number)=>x<-41&&x>-52&&(abs(x-officeSite.x)<officeSite.w+.05&&abs(z-officeSite.z)<officeSite.d+.05||
 abs(x-officeYard.x)<officeYard.w&&abs(z-officeYard.z)<officeYard.d||Math.hypot(x-foreman.x,z-foreman.z)<.5)
export const officeReserved=(x:number,z:number,margin=0)=>abs(x-officeSite.x)<officeSite.w+.6+margin&&z>officeSite.z-officeSite.d-.6-margin&&z<officeSite.z+officeSite.d+2.6+margin||
 abs(x-officeYard.x)<officeYard.w+.5+margin&&abs(z-officeYard.z)<officeYard.d+.5+margin
export const nearOffice=(x:number,z:number)=>abs(x-officeSite.x)<officeSite.w+.6&&z>officeSite.z+officeSite.d&&z<officeSite.z+officeSite.d+2.7
