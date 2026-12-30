export const playNames={
 picnic:'피크닉',chair:'캠핑 의자',swing:'그네',sled:'눈썰매',
 hammer:'뿅망치',bounce:'트램펄린',bubbles:'비눗방울',
 dance:'커플댄스 1번',twirl:'커플댄스 2번',disco:'커플댄스 3번'
}
export type Play=keyof typeof playNames
export const isPlay=(name:string):name is Play=>Object.hasOwn(playNames,name)
type Point={x:number,y:number,z:number}
export const withinReach=(a:Point,b:Point)=>Math.abs(a.y-b.y)<.9&&Math.hypot(a.x-b.x,a.z-b.z)<=2.2
export function slide(v:{x:number,z:number},x:number,z:number,dt:number){
 const n=Math.max(1,Math.hypot(x,z))
 const k=1-Math.exp(-(x||z?4:2.1)*dt)
 return {x:v.x+(x/n-v.x)*k,z:v.z+(z/n-v.z)*k}
}
